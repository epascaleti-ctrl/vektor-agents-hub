import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { CATALOG_SEED } from './shared/catalogData.js';
import {
  getWhatsAppConfigStatus,
  probeVertexAi,
  processWhatsAppIncoming,
  sendWhatsAppMessage,
  verifyMetaSignature,
} from './server/whatsappAgent.js';
import { buildIcsContent } from './server/bookingEngine.js';
import {
  ensureInstagramQueueSeeded,
  getInstagramStatus,
  publishQueueItemById,
  runDueScheduledInstagramPosts,
  runInstagramCommentAutoReplies,
} from './server/instagramPublisher.js';
import { getEmailProviderStatus, runDueQuoteFollowUps } from './server/emailService.js';
import {
  getAuditorTemplateCsv,
  renderGuionesWhatsappHtml,
  renderPromptsPackHtml,
  renderRecursosHubHtml,
} from './server/viralResourcesPage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOOTSTRAP_ADMIN_EMAIL = 'vortexiauy@gmail.com';

const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

let adminDb = null;
let adminAuth = null;
let catalogSeeded = false;
let vertexAiStatus = { status: 'pending', engine: null, error: null };

try {
  const adminApp =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({ projectId: firebaseConfig.projectId });
  adminDb = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
  adminAuth = getAuth(adminApp);
} catch (err) {
  console.warn('[Vektor Agents] Firebase Admin init skipped:', err.message);
}

async function ensureCatalogSeeded(forceOverwrite = false) {
  if (!adminDb) return { seeded: false, count: 0, reason: 'admin_unavailable' };
  const col = adminDb.collection('agents');
  const existingSnap = await col.get();
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));

  if (!forceOverwrite && existingIds.size >= CATALOG_SEED.length) {
    catalogSeeded = true;
    return { seeded: true, count: existingIds.size, added: 0 };
  }

  const batch = adminDb.batch();
  let added = 0;
  for (const item of CATALOG_SEED) {
    if (forceOverwrite || !existingIds.has(item.slug)) {
      batch.set(col.doc(item.slug), {
        ...item,
        updatedAt: new Date().toISOString(),
      });
      added += 1;
    }
  }
  if (added > 0) {
    await batch.commit();
  }
  catalogSeeded = true;
  return { seeded: true, count: Math.max(existingIds.size, CATALOG_SEED.length), added };
}

async function verifyAdminRequest(req) {
  if (!adminAuth || !adminDb) {
    const err = new Error('Servicios administrativos no disponibles en este entorno.');
    err.status = 503;
    throw err;
  }
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    const err = new Error('Token de autorización requerido.');
    err.status = 401;
    throw err;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  const decoded = await adminAuth.verifyIdToken(idToken);
  const isBootstrapAdmin =
    decoded.email === BOOTSTRAP_ADMIN_EMAIL && decoded.email_verified === true;
  if (isBootstrapAdmin) {
    return decoded;
  }
  const err = new Error('Acceso restringido a cuentas administradoras.');
  err.status = 403;
  throw err;
}

const app = express();
app.use(
  express.json({
    limit: '512kb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'vektor-agents-hub',
    catalogSeeded,
    whatsappReady: getWhatsAppConfigStatus().readyForMetaLive,
    vertexAi: vertexAiStatus,
    email: getEmailProviderStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/admin/seed-catalog', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const force = req.body?.force === true;
    const result = await ensureCatalogSeeded(force);
    res.json({ ok: true, ...result });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Error al sincronizar el catálogo.' });
  }
});

// Official Meta WhatsApp Cloud API webhook verification
app.get('/api/whatsapp/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || '';

  if (mode === 'subscribe' && expectedToken && token === expectedToken) {
    return res.status(200).send(String(challenge || ''));
  }
  return res.status(403).send('Forbidden');
});

// Official Meta WhatsApp Cloud API incoming messages webhook
app.post('/api/whatsapp/webhook', async (req, res) => {
  const appSecret = process.env.WHATSAPP_APP_SECRET || '';
  if (appSecret) {
    const sig = req.headers['x-hub-signature-256'];
    const rawBuf = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
    if (!verifyMetaSignature(rawBuf, typeof sig === 'string' ? sig : '', appSecret)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }
  }

  // Acknowledge receipt immediately per Meta Cloud API SLA, then process safely
  const entries = req.body?.entry;
  if (!Array.isArray(entries)) {
    return res.status(200).json({ received: true, processed: 0 });
  }

  let processed = 0;
  for (const entry of entries) {
    const changes = entry?.changes || [];
    for (const change of changes) {
      const value = change?.value;
      const messages = value?.messages || [];
      const contacts = value?.contacts || [];
      for (const msg of messages) {
        if (msg?.type !== 'text' || !msg?.text?.body || !msg?.from) continue;
        const fromPhone = String(msg.from);
        const contact = contacts.find((c) => c.wa_id === fromPhone);
        const contactName = contact?.profile?.name || `WhatsApp +${fromPhone}`;
        try {
          const outcome = await processWhatsAppIncoming({
            adminDb,
            phone: fromPhone,
            contactName,
            text: msg.text.body,
            persistToCrm: true,
          });
          await sendWhatsAppMessage(fromPhone, outcome.reply);
          processed += 1;
        } catch (err) {
          console.error('[WhatsApp Webhook] Processing error:', err.message);
        }
      }
    }
  }

  return res.status(200).json({ received: true, processed });
});

// Admin-only WhatsApp status & live simulator endpoints
app.get('/api/whatsapp/status', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    res.json(getWhatsAppConfigStatus());
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/whatsapp/simulate', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const text = String(req.body?.text || '').trim();
    const phone = String(req.body?.phone || '59899000111').trim();
    const contactName = String(req.body?.contactName || 'Prospecto Demo').trim();
    const persistToCrm = req.body?.persistToCrm === true;
    if (!text) {
      return res.status(400).json({ error: 'Mensaje requerido.' });
    }
    const outcome = await processWhatsAppIncoming({
      adminDb,
      phone,
      contactName,
      text,
      persistToCrm,
    });
    res.json(outcome);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Downloadable .ics calendar invite for autonomous bookings (protected by unguessable per-booking token)
app.get('/api/bookings/:id/:token.ics', async (req, res) => {
  try {
    if (!adminDb) return res.status(503).send('Agenda no disponible.');
    const snap = await adminDb.collection('bookings').doc(req.params.id).get();
    if (!snap.exists) return res.status(404).send('Reunión no encontrada.');
    const booking = snap.data();
    if (!booking?.icsToken || booking.icsToken !== req.params.token) {
      return res.status(403).send('Enlace inválido.');
    }
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="vektor-agents-${booking.id}.ics"`
    );
    res.send(buildIcsContent(booking));
  } catch (err) {
    res.status(500).send(err.message || 'Error al generar invitación.');
  }
});

// Admin-only autonomous bookings list & status management
app.get('/api/admin/bookings', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const snap = await adminDb
      .collection('bookings')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
    const bookings = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        phone: data.phone,
        contactName: data.contactName,
        companyName: data.companyName,
        verticalName: data.verticalName,
        slotLabel: data.slotLabel,
        status: data.status,
        icsUrl: data.icsUrl,
        googleCalendarUrl: data.googleCalendarUrl,
        createdAt: data.createdAt,
      };
    });
    res.json({ bookings });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.patch('/api/admin/bookings/:id', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const nextStatus = String(req.body?.status || '').trim();
    if (!['confirmada', 'completada', 'cancelada'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Estado inválido.' });
    }
    await adminDb.collection('bookings').doc(req.params.id).update({
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Admin-only Instagram Marketing & Automated Reels Publishing (@vortexiauy4)
app.get('/api/instagram/status', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const status = await getInstagramStatus();
    res.json(status);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.get('/api/instagram/queue', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const posts = await ensureInstagramQueueSeeded(adminDb);
    res.json({ posts });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/instagram/queue', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    if (!adminDb) return res.status(503).json({ error: 'Firestore no disponible.' });
    const title = String(req.body?.title || '').trim().slice(0, 140);
    const mediaType = String(req.body?.mediaType || 'REELS').toUpperCase() === 'IMAGE' ? 'IMAGE' : 'REELS';
    const mediaUrl = String(req.body?.mediaUrl || '').trim();
    const caption = String(req.body?.caption || '').trim().slice(0, 2200);
    const scheduledAt = String(req.body?.scheduledAt || new Date().toISOString()).trim();
    if (!title || !mediaUrl.startsWith('https://')) {
      return res.status(400).json({ error: 'Título y URL pública HTTPS del video/imagen son obligatorios.' });
    }
    const id = `ig_${Date.now()}`;
    const now = new Date().toISOString();
    const record = {
      id,
      title,
      mediaType,
      mediaUrl,
      caption,
      status: 'scheduled',
      scheduledAt,
      order: 50,
      publishedAt: null,
      igMediaId: null,
      permalink: null,
      lastError: null,
      createdAt: now,
      updatedAt: now,
    };
    await adminDb.collection('instagramPosts').doc(id).set(record);
    res.json({ ok: true, post: record });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.patch('/api/instagram/queue/:id', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    if (!adminDb) return res.status(503).json({ error: 'Firestore no disponible.' });
    const updates = { updatedAt: new Date().toISOString() };
    if (typeof req.body?.caption === 'string') updates.caption = req.body.caption.slice(0, 2200);
    if (typeof req.body?.scheduledAt === 'string') updates.scheduledAt = req.body.scheduledAt;
    if (typeof req.body?.status === 'string' && ['draft', 'scheduled'].includes(req.body.status)) {
      updates.status = req.body.status;
    }
    await adminDb.collection('instagramPosts').doc(req.params.id).update(updates);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/instagram/publish/:id', async (req, res) => {
  try {
    await verifyAdminRequest(req);
    const result = await publishQueueItemById(adminDb, req.params.id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/instagram/cron-run', async (req, res) => {
  try {
    const cronSecret = process.env.MARKETING_CRON_SECRET || '';
    const headerSecret = req.headers['x-cron-secret'];
    const isCronAuthorized = Boolean(cronSecret && headerSecret && headerSecret === cronSecret);
    if (!isCronAuthorized) {
      await verifyAdminRequest(req);
    }
    const targetId = typeof req.body?.postId === 'string' ? req.body.postId.trim() : '';
    if (targetId) {
      const published = await publishQueueItemById(adminDb, targetId);
      return res.json({ ok: true, mode: 'single', ...published });
    }
    const result = await runDueScheduledInstagramPosts(adminDb);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/marketing/followup-cron', async (req, res) => {
  try {
    const cronSecret = process.env.MARKETING_CRON_SECRET || '';
    const headerSecret = req.headers['x-cron-secret'];
    const isCronAuthorized = Boolean(cronSecret && headerSecret && headerSecret === cronSecret);
    if (!isCronAuthorized) {
      await verifyAdminRequest(req);
    }
    const minAgeHours =
      typeof req.body?.minAgeHours === 'number' && req.body.minAgeHours >= 1
        ? req.body.minAgeHours
        : 48;
    const result = await runDueQuoteFollowUps(adminDb, { minAgeHours });
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/instagram/comments-cron', async (req, res) => {
  try {
    const cronSecret = process.env.MARKETING_CRON_SECRET || '';
    const headerSecret = req.headers['x-cron-secret'];
    const isCronAuthorized = Boolean(cronSecret && headerSecret && headerSecret === cronSecret);
    if (!isCronAuthorized) {
      await verifyAdminRequest(req);
    }
    const result = await runInstagramCommentAutoReplies(adminDb);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.get('/recursos', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderRecursosHubHtml());
});

app.get('/recursos/descargar/prompts', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderPromptsPackHtml());
});

app.get('/recursos/descargar/guiones-whatsapp', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderGuionesWhatsappHtml());
});

app.get('/recursos/descargar/auditor-iva', (_req, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="plantilla_auditor_facturas_vektor_ia.csv"');
  res.send(getAuditorTemplateCsv());
});

app.post('/api/recursos/lead', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 120);
    const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
    const phone = String(req.body?.phone || '').trim().slice(0, 40);
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Nombre y correo válidos son obligatorios.' });
    }
    if (adminDb) {
      const now = new Date().toISOString();
      await adminDb.collection('leads').add({
        fullName: name,
        company: name,
        email,
        phone: phone || null,
        verticalInterest: 'Kit Recursos IA Gratis (/recursos)',
        source: 'viral_recursos',
        status: 'new',
        notes: 'Suscripto desde el Hub Viral /recursos (descarga gratuita).',
        createdAt: now,
        updatedAt: now,
      });
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/privacidad', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Política de Privacidad — Vektor IA (Vortex IA)</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.65;color:#111318;background:#f7f6f2}
    h1,h2{letter-spacing:-0.02em}
    .card{background:#fff;border:1px solid #e2dfd5;border-radius:12px;padding:28px}
    a{color:#0d6e52}
  </style>
</head>
<body>
  <div class="card">
    <h1>Política de Privacidad — Vektor IA (Vortex IA)</h1>
    <p><strong>Última actualización:</strong> 26 de diciembre de 2026</p>
    <p><strong>Vektor IA</strong>, plataforma desarrollada y operada por <strong>Vortex IA</strong>, brinda sus servicios comerciales en <a href="https://vektor-agents.cloud.run">vektor-agents.cloud.run</a> y a través de sus canales oficiales de atención vía WhatsApp Business Cloud API.</p>
    <h2>1. Datos que recopilamos</h2>
    <p>Recopilamos únicamente la información comercial que el usuario comparte voluntariamente al solicitar cotizaciones, pruebas de auditoría o escribirnos por WhatsApp: nombre, empresa, correo electrónico, número de teléfono y mensajes de consulta.</p>
    <h2>2. Finalidad del uso</h2>
    <p>Utilizamos estos datos exclusivamente para responder consultas comerciales, preparar simulaciones de ROI, gestionar propuestas solicitadas y dar seguimiento al servicio contratado. Nunca vendemos datos a terceros ni entrenamos modelos públicos con información confidencial de clientes.</p>
    <h2>3. Eliminación de datos y contacto</h2>
    <p>Puedes solicitar el acceso, corrección o eliminación total de tus datos en cualquier momento escribiendo a <a href="mailto:vortexiauy@gmail.com">vortexiauy@gmail.com</a> o vía WhatsApp comercial al <strong>+598 97 973 221</strong>.</p>
  </div>
</body>
</html>`);
});

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Vektor Agents listening on http://localhost:${port}`);
  ensureCatalogSeeded(false)
    .then((res) => {
      if (res.seeded) {
        console.log(
          `[Vektor Agents] Catalog verified (${res.count} verticals, ${res.added} added).`
        );
      }
    })
    .catch((err) => {
      console.warn('[Vektor Agents] Deferred catalog seed notice:', err.message);
    });
  probeVertexAi()
    .then((result) => {
      vertexAiStatus = result;
      console.log(`[Vektor Agents] Vertex AI probe: ${JSON.stringify(result)}`);
    })
    .catch((err) => {
      vertexAiStatus = { status: 'error', engine: null, error: err.message };
      console.warn('[Vektor Agents] Vertex AI probe failed:', err.message);
    });
});
