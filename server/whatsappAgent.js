import crypto from 'node:crypto';
import { applicationDefault } from 'firebase-admin/app';
import { CATALOG_SEED } from '../shared/catalogData.js';
import {
  buildFullSystemPrompt,
  matchFaqOrObjection,
} from './salesKnowledgeBase.js';
import {
  cancelPhoneBookings,
  createAutonomousBooking,
  getAvailableSlots,
  getWeekdaySlotsForMonth,
  parseRequestedDateTime,
  parseRequestedMonth,
  parseRequestedWeekday,
} from './bookingEngine.js';
import {
  CENTRAL_EMAIL,
  getEmailProviderStatus,
  sendCommercialQuoteEmail,
} from './emailService.js';

const VERTICAL_KEYWORDS = [
  {
    slug: 'automatizacion-contable-financiera',
    keywords: ['7', '07', 'factura', 'facturas', 'iva', 'duplicad', 'contab', 'concilia', 'finanz', 'auditor'],
  },
  {
    slug: 'ventas-atencion-cliente',
    keywords: ['5', '05', 'venta', 'ventas', 'lead', 'leads', 'soporte', 'cliente', 'whatsapp', 'sdr', 'atencion'],
  },
  {
    slug: 'gestion-publicidad-digital',
    keywords: ['2', '02', 'publicidad', 'ads', 'pauta', 'meta', 'google ads', 'roas', 'marketing', 'cpa'],
  },
  {
    slug: 'compras-cadena-suministro',
    keywords: ['3', '03', 'compra', 'compras', 'proveedor', 'proveedores', 'suministro', 'stock', 'procurement', 'logistica'],
  },
  {
    slug: 'ecommerce-compras-autonomas',
    keywords: ['4', '04', 'ecommerce', 'tienda', 'vuelo', 'hotel', 'reserva', 'afiliado', 'catalogo'],
  },
  {
    slug: 'pagos-cripto-autonomos',
    keywords: ['1', '01', 'cripto', 'crypto', 'x402', 'mpp', 'usdc', 'stablecoin', 'api', 'micropago'],
  },
  {
    slug: 'infraestructura-multi-agente',
    keywords: ['6', '06', 'multi-agente', 'multiagente', 'orquest', 'coordinar', 'infraestructura'],
  },
  {
    slug: 'operaciones-bancarias-fraude',
    keywords: ['8', '08', 'banco', 'bancaria', 'fraude', 'aml', 'kyc', 'lavado', 'fintech'],
  },
  {
    slug: 'seguridad-agentes-ia',
    keywords: ['9', '09', 'permiso', 'permisos', 'identidad', 'iam', 'auditoria de agentes', 'filtracion'],
  },
  {
    slug: 'pruebas-seguridad-software',
    keywords: ['10', 'pentest', 'software', 'ci/cd', 'codigo', 'vulnerabilidad', 'appsec', 'release'],
  },
];

const NON_COMPANY_STARTERS = new Set([
  'hola', 'holaa', 'holaaa', 'ola', 'olaa', 'buenas', 'buenos', 'buen', 'dias',
  'tardes', 'noches', 'hey', 'alo', 'todo', 'bien', 'tal', 'si', 'sí', 'no',
  'ok', 'okey', 'dale', 'genial', 'perfecto', 'gracias', 'quiero', 'necesito',
  'cuanto', 'cuánto', 'como', 'cómo', 'cual', 'cuál', 'que', 'qué', 'tengo',
  'unos', 'aprox', 'mas', 'más', 'menos', 'pero', 'para', 'por', 'con', 'sin',
  'me', 'mi', 'nos', 'estoy', 'estamos', 'busco', 'precio', 'costo', 'piloto',
  'catalogo', 'agendar', 'agendame', 'agenda', 'reunion', 'llamada', 'lunes',
  'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo', 'manana',
  'hoy', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'setiembre', 'octubre', 'noviembre', 'diciembre',
]);

let cachedCatalog = null;
let cachedCatalogAt = 0;
const CATALOG_CACHE_TTL_MS = 60_000;

async function getLiveCatalog(adminDb) {
  const now = Date.now();
  if (cachedCatalog && now - cachedCatalogAt < CATALOG_CACHE_TTL_MS) {
    return cachedCatalog;
  }
  if (!adminDb) {
    return CATALOG_SEED;
  }
  try {
    const snap = await adminDb.collection('agents').orderBy('order', 'asc').get();
    if (!snap.empty) {
      cachedCatalog = snap.docs.map((d) => d.data());
      cachedCatalogAt = now;
      return cachedCatalog;
    }
  } catch (err) {
    console.warn('[WhatsApp Agent] Live catalog read fallback:', err.message);
  }
  return CATALOG_SEED;
}

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function detectVerticalSlug(text) {
  const norm = normalizeText(text);
  for (const entry of VERTICAL_KEYWORDS) {
    for (const kw of entry.keywords) {
      if (kw.length <= 2) {
        const re = new RegExp(`(^|\\s|#)${kw}(\\s|$|\\.|,)`);
        if (re.test(norm)) return entry.slug;
      } else if (norm.includes(kw)) {
        return entry.slug;
      }
    }
  }
  return null;
}

function extractCompanyName(text, askedForCompany = false) {
  const raw = String(text || '').trim();
  const explicitMatch = raw.match(
    /(?:empresa|compa[ñn]ia|compa[ñn]ía|somos|trabajo en|me llamo.*?de)\s+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9&.\- ]{1,40})/i
  );
  if (explicitMatch) {
    const candidate = explicitMatch[1]
      .split(/\s+(?:y|pero|no|tengo|unos|con|para|cuanto|cuánto)\b/i)[0]
      .trim()
      .replace(/[.,;:!?]+$/, '');
    if (candidate.length >= 2 && !NON_COMPANY_STARTERS.has(normalizeText(candidate))) {
      return candidate.slice(0, 120);
    }
  }

  if (askedForCompany) {
    const leadMatch = raw.match(
      /^([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9&.\-]{2,30})(?:\s+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9&.\-]{1,25}))?/
    );
    if (leadMatch) {
      const firstWord = leadMatch[1];
      if (!NON_COMPANY_STARTERS.has(normalizeText(firstWord))) {
        const secondWord =
          leadMatch[2] && !NON_COMPANY_STARTERS.has(normalizeText(leadMatch[2]))
            ? ` ${leadMatch[2]}`
            : '';
        return `${firstWord}${secondWord}`.slice(0, 120);
      }
    }
  }

  return null;
}

function extractBudgetUsd(text) {
  const match = String(text || '').match(/\$\s?(\d{3,6})|(\d{3,6})\s?(?:usd|dolares|dólares)/i);
  if (!match) return null;
  const raw = Number((match[1] || match[2] || '').replace(/[^\d]/g, ''));
  return Number.isFinite(raw) && raw > 0 ? raw : null;
}

function extractEmail(text) {
  const match = String(text || '').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  return match ? match[0].toLowerCase().slice(0, 160) : null;
}

function extractMonthlyVolume(text) {
  const norm = normalizeText(text).replace(/[.,]/g, ' ');
  const contextual = norm.match(
    /(?:unos|aprox|alrededor de|cerca de|como|son|manejo|manejamos|procesamos|recibimos|tengo)?\s*(\d{1,6})\s*(?:por mes|al mes|mensual|mensuales|mes|facturas|leads|tickets|consultas|ordenes|agentes|repositorios|campanas|ventas)/
  );
  if (contextual) {
    const n = Number(contextual[1]);
    if (Number.isFinite(n) && n > 0) return n;
  }
  const fallback = norm.match(/\b(\d{2,5})\b/);
  if (
    fallback &&
    (norm.includes('mes') ||
      norm.includes('volum') ||
      norm.includes('cantid') ||
      norm.includes('cuanto') ||
      norm.includes('cost'))
  ) {
    const n = Number(fallback[1]);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

function estimateMonthlyQuoteUsd(vertical, rawVolume) {
  if (!vertical) return 1350;
  if (!rawVolume || rawVolume <= 0) return vertical.baseMonthlyUsd;
  const metricLower = normalizeText(vertical.unitMetricLabel || '');
  let scaledUnits = rawVolume;
  if (metricLower.includes('miles')) {
    scaledUnits = Math.max(1, rawVolume / 1000);
  } else if (metricLower.includes('cientos')) {
    scaledUnits = Math.max(1, rawVolume / 100);
  }
  const outcomePrice = Math.round(
    vertical.baseMonthlyUsd * 0.55 + scaledUnits * vertical.unitPriceUsd * 0.85
  );
  return Math.max(Math.round(vertical.baseMonthlyUsd * 0.6), outcomePrice);
}

function isBookingIntent(normText, requestedMonth, requestedWeekday, parsedChoice) {
  return Boolean(
    requestedMonth ||
      requestedWeekday ||
      parsedChoice?.slot ||
      normText.includes('agend') ||
      normText.includes('reunion') ||
      normText.includes('llamada') ||
      normText.includes('videollamada') ||
      normText.includes('horario') ||
      normText.includes('disponib') ||
      normText.includes('coordinar') ||
      normText.includes('coordinemos') ||
      normText.includes('turno') ||
      normText.includes('cita') ||
      normText.includes('reprogram') ||
      normText.includes('cuando tenes') ||
      normText.includes('cuando tienes') ||
      normText.includes('cuando podes') ||
      normText.includes('cuando puedes') ||
      normText.includes('que dias') ||
      normText.includes('otro dia') ||
      normText.includes('otro mes') ||
      normText.includes('semana que viene') ||
      normText.includes('proxima semana')
  );
}

function isCancelBookingIntent(normText) {
  return (
    normText.includes('cancelar reunion') ||
    normText.includes('cancelar cita') ||
    normText.includes('cancelar llamada') ||
    (normText.includes('cancelar') && normText.includes('agenda'))
  );
}

export function verifyMetaSignature(rawBodyBuffer, signatureHeader, appSecret) {
  if (!appSecret) return true;
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
  const expected =
    'sha256=' +
    crypto
      .createHmac('sha256', appSecret)
      .update(rawBodyBuffer)
      .digest('hex');
  const a = Buffer.from(signatureHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function handleAutonomousScheduling({
  adminDb,
  phone,
  contactName,
  userMessage,
  session,
  liveCatalog,
}) {
  const norm = normalizeText(userMessage);
  const awaitingSlot = Boolean(session.awaitingBookingSlot);
  const offeredSlots = Array.isArray(session.offeredSlots) ? session.offeredSlots : [];

  // Cancel booking request
  if (isCancelBookingIntent(norm)) {
    const count = await cancelPhoneBookings(adminDb, phone);
    return {
      handled: true,
      reply:
        count > 0
          ? `Listo, cancelé tu reunión anterior y liberé el horario. Cuando quieras volver a agendar, solo escríbeme *"agendar"* y te muestro horarios libres.`
          : `No encontré ninguna reunión activa pendiente para cancelar. Si deseas agendar una nueva, dime *"agendar"* y te muestro horarios disponibles.`,
      awaitingBookingSlot: false,
      offeredSlots: [],
      booking: null,
      isQualified: true,
    };
  }

  // Try parsing a slot selection, explicit date ("12 de enero a las 11"), target month ("en enero"), or weekday ("para los jueves")
  const parsedChoice = parseRequestedDateTime(userMessage, awaitingSlot ? offeredSlots : []);
  const requestedMonth = parseRequestedMonth(userMessage);
  const requestedWeekday = parseRequestedWeekday(userMessage);
  const startNextWeek = norm.includes('semana que viene') || norm.includes('proxima semana');
  const wantsToBook = isBookingIntent(norm, requestedMonth, requestedWeekday, parsedChoice);

  if (!wantsToBook && !(awaitingSlot && parsedChoice)) {
    return { handled: false };
  }

  const verticalSlug =
    session.verticalSlug ||
    (parsedChoice?.matchedOffered ? null : detectVerticalSlug(userMessage)) ||
    'ventas-atencion-cliente';
  const vertical =
    liveCatalog.find((a) => a.slug === verticalSlug) ||
    CATALOG_SEED.find((a) => a.slug === verticalSlug) ||
    CATALOG_SEED[4];
  const companyName =
    session.companyName || extractCompanyName(userMessage, false) || contactName || `Prospecto +${phone}`;

  // Case 1: Prospect picked a specific slot or explicit date/time -> book immediately!
  if (parsedChoice?.slot) {
    const result = await createAutonomousBooking({
      adminDb,
      phone,
      contactName,
      companyName,
      verticalName: vertical.name,
      verticalSlug: vertical.slug,
      slot: parsedChoice.slot,
    });

    if (result.conflict) {
      const freshSlots = await getAvailableSlots(adminDb, 3, requestedMonth, startNextWeek);
      const listText = freshSlots
        .map((s, idx) => `*${idx + 1}.* ${s.label}`)
        .join('\n');
      return {
        handled: true,
        reply: `Ese horario justo quedó ocupado. Aquí tienes los próximos horarios libres para confirmar en 1 paso:\n${listText}\n\nResponde con *1*, *2* o *3* o dime otro día y hora.`,
        awaitingBookingSlot: true,
        offeredSlots: freshSlots,
        booking: null,
        isQualified: true,
      };
    }

    const b = result.booking;
    return {
      handled: true,
      reply: `✅ *¡Reunión agendada y confirmada automáticamente!*\n• *Cuándo:* ${b.slotLabel}\n• *Tema:* ${b.verticalName} (${b.companyName})\n• *Duración:* 30 min (diagnóstico + Piloto 14 días)\n• *Agregar a tu calendario:* ${b.icsUrl}\n\nSi necesitas cambiar el horario, solo escríbeme *"reprogramar"* o indícame otro mes/fecha por este mismo chat.`,
      awaitingBookingSlot: false,
      offeredSlots: [],
      booking: b,
      isQualified: true,
    };
  }

  // Case 2: Prospect asked for a specific weekday without an hour ("para los jueves", "qué jueves tenés en enero")
  if (requestedWeekday) {
    if (requestedWeekday.dayOfWeek === 0 || requestedWeekday.dayOfWeek === 6) {
      const slots = await getAvailableSlots(adminDb, 4, requestedMonth, startNextWeek);
      const slotLines = slots.map((s, idx) => `*${idx + 1}.* ${s.label}`).join('\n');
      return {
        handled: true,
        reply: `Atendemos reuniones de *lunes a viernes* (09:00 a 18:00 hs UY). Aquí tienes los próximos horarios libres:\n${slotLines}\n\nResponde con *1*, *2*, *3* o *4* para confirmar al instante.`,
        awaitingBookingSlot: true,
        offeredSlots: slots,
        booking: null,
        isQualified: true,
      };
    }

    const { monthLabel, groups } = await getWeekdaySlotsForMonth(
      adminDb,
      requestedWeekday.dayOfWeek,
      requestedMonth
    );

    if (groups.length > 0) {
      const lines = groups
        .map((g, idx) => `*${idx + 1}.* ${g.dateLabel} — Horarios: ${g.hoursText} hs`)
        .join('\n');
      const offeredDefaults = groups.map((g) => g.defaultSlot);
      const sampleIdx = groups.length >= 2 ? 2 : 1;
      const sampleDay = groups[sampleIdx - 1].day;
      return {
        handled: true,
        reply: `Estos son los *${requestedWeekday.plural} disponibles en ${monthLabel}* (hora Uruguay):\n${lines}\n\nResponde con la opción y hora que prefieras (ej. *"${sampleIdx} a las 15"* o *"el ${sampleDay} a las 11"*, o solo *"1"* para el primer horario) y te la confirmo al instante.`,
        awaitingBookingSlot: true,
        offeredSlots: offeredDefaults,
        booking: null,
        isQualified: true,
      };
    }
  }

  // Case 3: Prospect asked for a specific month ("En enero cuando tenes?"), next week, or general availability
  const slots = await getAvailableSlots(adminDb, 4, requestedMonth, startNextWeek);
  const slotLines = slots.map((s, idx) => `*${idx + 1}.* ${s.label}`).join('\n');
  const scopeLabel = requestedMonth
    ? `en ${requestedMonth.label}`
    : startNextWeek
      ? 'para la próxima semana'
      : 'próximos';

  return {
    handled: true,
    reply: `¡Perfecto! Estos son los *horarios libres ${scopeLabel}* para una reunión de diagnóstico (30 min):\n${slotLines}\n\nResponde con *1*, *2*, *3* o *4* (o dime un día puntual, ej. *"todos los jueves"* o *"15 de enero a las 11"*) y te confirmo la invitación al instante.`,
    awaitingBookingSlot: true,
    offeredSlots: slots,
    booking: null,
    isQualified: true,
  };
}

let cachedVertexToken = null;
let cachedVertexTokenExpiry = 0;

async function getVertexAccessToken() {
  if (process.env.VERTEX_ACCESS_TOKEN) {
    return process.env.VERTEX_ACCESS_TOKEN;
  }
  const now = Date.now();
  if (cachedVertexToken && now < cachedVertexTokenExpiry - 60_000) {
    return cachedVertexToken;
  }

  // 1. Fast path on Cloud Run / GCE via metadata server
  try {
    const metaRes = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      {
        headers: { 'Metadata-Flavor': 'Google' },
        signal: AbortSignal.timeout(1500),
      }
    );
    if (metaRes.ok) {
      const meta = await metaRes.json();
      if (meta?.access_token) {
        cachedVertexToken = meta.access_token;
        cachedVertexTokenExpiry = now + (Number(meta.expires_in) || 3000) * 1000;
        return cachedVertexToken;
      }
    }
  } catch {
    // Not running on GCE/Cloud Run metadata server; fall back to ADC below
  }

  // 2. Application Default Credentials fallback
  try {
    const tokenObj = await applicationDefault().getAccessToken();
    if (tokenObj?.access_token) {
      cachedVertexToken = tokenObj.access_token;
      cachedVertexTokenExpiry = now + (Number(tokenObj.expires_in) || 3000) * 1000;
      return cachedVertexToken;
    }
  } catch {
    return null;
  }
  return null;
}

function parseGeminiJsonResponse(data) {
  const rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');
  if (!rawText) return null;

  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    // Resilient salvage if a model ever leaves an unescaped quote inside "reply"
    const replyMatch = rawText.match(/"reply"\s*:\s*"([\s\S]*?)"\s*,\s*"(?:verticalSlug|companyName|contactEmail|estimatedBudgetUsd|wantsHuman|isQualified)"/);
    if (replyMatch && replyMatch[1]) {
      parsed = {
        reply: replyMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim(),
        verticalSlug: null,
        companyName: null,
        contactEmail: null,
        estimatedBudgetUsd: null,
        wantsHuman: false,
        isQualified: true,
      };
    } else {
      console.warn('[WhatsApp Agent] Malformed Gemini JSON skipped:', err.message);
      return null;
    }
  }

  if (!parsed || typeof parsed.reply !== 'string' || !parsed.reply.trim()) {
    return null;
  }
  if (parsed.companyName && NON_COMPANY_STARTERS.has(normalizeText(parsed.companyName))) {
    parsed.companyName = null;
  }
  if (parsed.contactEmail && !extractEmail(parsed.contactEmail)) {
    parsed.contactEmail = null;
  }
  return parsed;
}

const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reply: { type: 'STRING' },
    verticalSlug: { type: 'STRING', nullable: true },
    companyName: { type: 'STRING', nullable: true },
    contactEmail: { type: 'STRING', nullable: true },
    estimatedBudgetUsd: { type: 'NUMBER', nullable: true },
    wantsHuman: { type: 'BOOLEAN' },
    isQualified: { type: 'BOOLEAN' },
    isCommercialLead: { type: 'BOOLEAN' },
    leadScore: { type: 'STRING', enum: ['alto', 'medio', 'descartado'] },
  },
  required: ['reply', 'wantsHuman', 'isQualified', 'isCommercialLead', 'leadScore'],
};

async function generateGeminiReply(userMessage, session, liveCatalog) {
  const systemPrompt = buildFullSystemPrompt(liveCatalog, session);

  const historyText = (session.history || [])
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'Cliente' : 'Agente'}: ${m.text}`)
    .join('\n');

  const requestPayload = {
    systemInstruction: { role: 'system', parts: [{ text: systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${historyText ? `Historial reciente:\n${historyText}\n\n` : ''}Nuevo mensaje del cliente:\n${userMessage}`,
          },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: 1400,
      responseMimeType: 'application/json',
      responseSchema: GEMINI_RESPONSE_SCHEMA,
    },
  };

  // Primary: Vertex AI Gemini 3.5 Flash-Lite (global endpoint: highest availability & lowest PayGo rate)
  const vertexEnabled = process.env.VERTEX_ENABLED !== 'false';
  const vertexProject =
    process.env.VERTEX_PROJECT_ID ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCLOUD_PROJECT ||
    'complete-coyote-6lhpf';
  const vertexLocation = process.env.VERTEX_LOCATION || 'global';
  const primaryModel = process.env.VERTEX_MODEL || 'gemini-3.5-flash-lite';
  const candidateModels = [...new Set([primaryModel, 'gemini-3.8-flash'])];

  if (vertexEnabled && vertexProject) {
    const accessToken = await getVertexAccessToken();
    if (accessToken) {
      const host =
        vertexLocation === 'global'
          ? 'aiplatform.googleapis.com'
          : `${vertexLocation}-aiplatform.googleapis.com`;
      const headers = {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      };
      if (process.env.VERTEX_USER_PROJECT) {
        headers['X-Goog-User-Project'] = process.env.VERTEX_USER_PROJECT;
      }

      for (const modelId of candidateModels) {
        try {
          const vertexUrl = `https://${host}/v1/projects/${encodeURIComponent(vertexProject)}/locations/${encodeURIComponent(vertexLocation)}/publishers/google/models/${encodeURIComponent(modelId)}:generateContent`;
          const res = await fetch(vertexUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(requestPayload),
          });
          if (res.ok) {
            const data = await res.json();
            const parsed = parseGeminiJsonResponse(data);
            if (parsed) {
              return { ...parsed, _engine: `vertex-${modelId}` };
            }
          } else {
            const errText = await res.text().catch(() => '');
            console.warn(`[WhatsApp Agent] Vertex AI (${modelId}) HTTP ${res.status}: ${errText.slice(0, 220)}`);
          }
        } catch (err) {
          console.warn(`[WhatsApp Agent] Vertex AI (${modelId}) error:`, err.message);
        }
      }
    }
  }

  // Secondary fallback: Google AI Studio API Key (if configured and funded)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const aiStudioUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(aiStudioUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...requestPayload,
      systemInstruction: { parts: [{ text: systemPrompt }] },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const parsed = parseGeminiJsonResponse(data);
  return parsed ? { ...parsed, _engine: 'gemini-3.5-flash-lite' } : null;
}

function getUruguayTimeGreeting() {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Montevideo',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const h = Number(hourStr);
    if (h >= 5 && h < 12) return '¡Buen día';
    if (h >= 12 && h < 20) return '¡Buenas tardes';
    return '¡Buenas noches';
  } catch {
    return '¡Hola';
  }
}

function detectGreetingOrSmallTalk(normText) {
  const cleaned = normText.replace(/[¿?¡!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;

  const asksHowAreYou =
    cleaned.includes('como estas') ||
    cleaned.includes('como andas') ||
    cleaned.includes('como va') ||
    cleaned.includes('y vos') ||
    cleaned.includes('y tu');

  const isGreeting =
    /^(h?ola+|buenas?|buen dia|buenos dias|buenas tardes|buenas noches|hey|hi|hello|saludos|que tal|como estas|como andas|todo bien)(\s+(como estas|como andas|todo bien|que tal|che|equipo|vektor))?$/.test(
      cleaned
    );

  const isPositiveCheckIn =
    /^(todo bien|bien|muy bien|excelente|genial|barbaro|de diez|todo en orden)(\s+(gracias|por suerte|por aca|y vos|y tu|che))?$/.test(
      cleaned
    );

  const isThanks =
    /^(gracias|muchas gracias|mil gracias|te agradezco|genial gracias|perfecto gracias|ok gracias|dale gracias)$/.test(
      cleaned
    );

  if (isThanks) return 'thanks';
  if (asksHowAreYou && cleaned.length <= 50) return 'how_are_you';
  if (isPositiveCheckIn && cleaned.length <= 40) return 'positive_checkin';
  if (isGreeting) return 'greeting';
  return null;
}

function generateDeterministicReply(userMessage, session, liveCatalog) {
  const norm = normalizeText(userMessage);
  const firstName = String(session.contactName || '')
    .split(/\s+/)[0]
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '');
  const cleanName = firstName && firstName.toLowerCase() !== 'whatsapp' ? firstName : '';
  const greetName = cleanName ? ` ${cleanName}` : '';
  const commaName = cleanName ? `${cleanName}, ` : '';

  const smallTalk = detectGreetingOrSmallTalk(norm);
  if (smallTalk === 'greeting') {
    const timeGreet = getUruguayTimeGreeting();
    return {
      reply: `${timeGreet}${greetName}! 👋 Bienvenido a *Vektor IA*.\n\nSoy tu asesor comercial de *Vektor IA*. ¿Cómo estás? Contame con total confianza: ¿en qué te puedo ayudar hoy?`,
      verticalSlug: null,
      companyName: null,
      monthlyVolume: null,
      estimatedBudgetUsd: null,
      wantsHuman: false,
      isQualified: false,
      resetContext: true,
    };
  }

  if (smallTalk === 'how_are_you') {
    return {
      reply: `¡Todo muy bien por acá${greetName}, gracias por preguntar! 😊 Espero que estés teniendo una excelente jornada.\n\nContame un poco sobre tu negocio: ¿qué proceso te gustaría simplificar, ahorrar tiempo o hacer crecer hoy? (Por ejemplo: facturas y controles, ventas por WhatsApp, publicidad o una reunión rápida de 15 min).`,
      verticalSlug: session.verticalSlug || null,
      companyName: session.companyName || null,
      monthlyVolume: session.monthlyVolume || null,
      estimatedBudgetUsd: session.estimatedBudgetUsd || null,
      wantsHuman: false,
      isQualified: Boolean(session.isQualified),
    };
  }

  if (smallTalk === 'positive_checkin') {
    return {
      reply: `¡Qué bueno escuchar eso${greetName}! 🙌\n\nContame: ¿en qué te puedo dar una mano hoy para tu empresa? Podemos ver cómo ahorrar horas en *facturación*, acelerar *ventas por WhatsApp*, mejorar *publicidad* o revisar precios y opciones a tu medida.`,
      verticalSlug: session.verticalSlug || null,
      companyName: session.companyName || null,
      monthlyVolume: session.monthlyVolume || null,
      estimatedBudgetUsd: session.estimatedBudgetUsd || null,
      wantsHuman: false,
      isQualified: Boolean(session.isQualified),
    };
  }

  if (smallTalk === 'thanks') {
    return {
      reply: `¡Es un placer ayudarte${greetName}! 😊 Quedo a total disposición por acá.\n\nCuando quieras dar el próximo paso —ya sea probar *gratis* el Auditor o reservar 15 min escribiendo *"agendar"*— me escribís y lo coordinamos al instante.`,
      verticalSlug: session.verticalSlug || null,
      companyName: session.companyName || null,
      monthlyVolume: session.monthlyVolume || null,
      estimatedBudgetUsd: session.estimatedBudgetUsd || null,
      wantsHuman: false,
      isQualified: Boolean(session.isQualified),
    };
  }

  const lastAgentText =
    [...(session.history || [])].reverse().find((m) => m.role === 'agent')?.text || '';
  const askedForCompany = normalizeText(lastAgentText).includes('nombre de tu empresa');

  const detectedSlug = detectVerticalSlug(userMessage) || session.verticalSlug || null;
  const detectedCompany =
    extractCompanyName(userMessage, askedForCompany) || session.companyName || null;
  const detectedVolume = extractMonthlyVolume(userMessage) || session.monthlyVolume || null;
  const detectedBudget = extractBudgetUsd(userMessage) || session.estimatedBudgetUsd || null;
  const asksCost =
    norm.includes('cuanto') ||
    norm.includes('costar') ||
    norm.includes('cuesta') ||
    norm.includes('precio') ||
    norm.includes('tarifa') ||
    norm.includes('presupuesto') ||
    norm.includes('saldria') ||
    norm.includes('sale');
  const wantsHuman =
    norm.includes('humano') ||
    norm.includes('persona') ||
    norm.includes('asesor');

  const activeCatalog = liveCatalog.filter((a) => a.status !== 'paused');
  const vertical = detectedSlug
    ? liveCatalog.find((a) => a.slug === detectedSlug) || null
    : null;

  const faqMatch = matchFaqOrObjection(norm, vertical, liveCatalog, cleanName);
  if (faqMatch) {
    return {
      reply: faqMatch.reply,
      verticalSlug: detectedSlug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: detectedBudget || (vertical ? vertical.baseMonthlyUsd : 1500),
      wantsHuman,
      isQualified: Boolean(faqMatch.isQualified || session.isQualified),
    };
  }

  if (wantsHuman) {
    const refName = vertical ? vertical.name : 'agentes de IA a medida';
    return {
      reply: `¡Con mucho gusto${greetName}! Para coordinar con un asesor comercial de *Vektor IA (Vortex IA)* sobre *${refName}*${detectedCompany ? ` (${detectedCompany})` : ''}, elegí lo que te quede más cómodo:\n1. *Dejarnos tu contacto:* pasame tu empresa y correo electrónico y nuestro equipo de *${CENTRAL_EMAIL}* se comunica con vos.\n2. *Agendar en el calendario ahora:* escribime *"agendar"* (o el día que prefieras, ej. *"jueves"*) y reservamos 15 minutos al instante.`,
      verticalSlug: detectedSlug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: detectedBudget || (vertical ? vertical.baseMonthlyUsd : 1500),
      wantsHuman: true,
      isQualified: true,
      isCommercialLead: true,
      leadScore: 'alto',
    };
  }

  if (vertical && (detectedVolume || asksCost)) {
    const estimatedOutcome = estimateMonthlyQuoteUsd(vertical, detectedVolume || 50);
    const volText = detectedVolume ? `para *~${detectedVolume} operaciones/mes*` : 'para un volumen inicial';
    const companyLabel = detectedCompany ? ` para *${detectedCompany}*` : '';
    return {
      reply: `${commaName}acá tenés los números claros${companyLabel} en *${vertical.name}* (${volText}):\n• *Plan por resultado:* desde *$${estimatedOutcome} USD/mes* (pensado para generar *ahorro* y ROI promedio ${vertical.avgRoiMultiplier}x).\n• *Suscripción estándar:* desde *$${vertical.baseMonthlyUsd} USD/mes*.\n• *Piloto Acotado de 14 días:* *$1,500 USD* pago único (*10 días* de relevamiento/armado + *4 días* de prueba real en vivo con 1 KPI garantizado).\n\n¿Sentís que este esquema encaja con lo que buscás? Si querés, reservamos 15 min un *martes* o un *jueves* escribiendo *"agendar"*.`,
      verticalSlug: vertical.slug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: estimatedOutcome,
      wantsHuman: false,
      isQualified: true,
    };
  }

  if (vertical && detectedCompany && !session.companyRegisteredNotified) {
    const budget = detectedBudget || vertical.baseMonthlyUsd;
    const crossSellHint =
      vertical.slug === 'automatizacion-contable-financiera'
        ? ' (y si luego sumás *Ventas WhatsApp*, aplicás *10% de descuento*)'
        : vertical.slug === 'ventas-atencion-cliente'
          ? ' (y si luego sumás *Auditor de Facturas*, aplicás *10% de descuento*)'
          : '';
    return {
      reply: `¡Excelente${greetName}! Ya dejé registrada a *${detectedCompany}* para *${vertical.name}* (desde *$${budget} USD/mes*, lista en *${vertical.implementationWeeks} semanas*${crossSellHint}).\n\nPara dar el próximo paso sin vueltas: ¿preferís que reservemos *15 min* un *martes* o un *jueves* para definir tu Piloto de 14 días? Escribime el día o *"agendar"* y te confirmo al instante.`,
      verticalSlug: vertical.slug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: budget,
      wantsHuman: false,
      isQualified: true,
      markCompanyNotified: true,
    };
  }

  const confirmsLater =
    norm.includes('confirmarte despues') ||
    norm.includes('te confirmo despues') ||
    norm.includes('te confirmo por ahi') ||
    norm.includes('confirmarte por ahi') ||
    norm.includes('te confirmo por mail') ||
    norm.includes('te confirmo luego');

  if (confirmsLater) {
    return {
      reply: `¡Por supuesto${greetName}! Revisalo con total tranquilidad y confirmame cuando te quede cómodo, ya sea por mail o por este mismo WhatsApp.\n\nSi en algún momento querés bloquear 15 minutos sin vueltas, solo escribime *"agendar"* y te paso los horarios libres al instante. ¡Quedo a las órdenes!`,
      verticalSlug: detectedSlug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: detectedBudget || (vertical ? vertical.baseMonthlyUsd : 1500),
      wantsHuman: false,
      isQualified: true,
    };
  }

  if (vertical && !askedForCompany && (session.turns || 0) < 2) {
    const firstDeliverable = vertical.deliverables?.[0]
      ? `\n• *Beneficio clave:* ${vertical.deliverables[0]}.`
      : '';
    return {
      reply: `¡Muy buena elección${greetName}! *${vertical.name}* es una de nuestras soluciones más comprobadas:\n• *Inversión:* desde *$${vertical.baseMonthlyUsd} USD/mes* (ROI promedio *${vertical.avgRoiMultiplier}x* · listo en *${vertical.implementationWeeks} semanas* o Piloto en *14 días*).${firstDeliverable}\n\nPara prepararte un estimado exacto de *ahorro*, contame: ¿cuál es el nombre de tu empresa y qué volumen mensual manejan? (O decime *"agendar"* si preferís verlo directo en 15 min).`,
      verticalSlug: vertical.slug,
      companyName: null,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: detectedBudget || vertical.baseMonthlyUsd,
      wantsHuman: false,
      isQualified: false,
    };
  }

  if (asksCost) {
    const v7 = activeCatalog.find((a) => a.slug === 'automatizacion-contable-financiera');
    const v5 = activeCatalog.find((a) => a.slug === 'ventas-atencion-cliente');
    const v2 = activeCatalog.find((a) => a.slug === 'gestion-publicidad-digital');
    return {
      reply: `Con gusto${greetName}, te paso nuestras referencias claras en USD (sin sorpresas y atadas a resultados):\n• *Piloto Garantizado de 14 días:* desde *$1,500 USD* pago único (*10 días* de relevamiento, info y armado + *4 días* de prueba real en vivo con 1 KPI medible).\n• *#07 Auditor de Facturas e IVA:* desde *$${v7?.baseMonthlyUsd ?? 1350}/mes* (podés probarlo *gratis* en la web).\n• *#05 Ventas y Soporte WhatsApp 24/7:* desde *$${v5?.baseMonthlyUsd ?? 1100}/mes*.\n• *#02 Publicidad Digital Autónoma:* desde *$${v2?.baseMonthlyUsd ?? 1450}/mes* (y *10% a 18% de ahorro* al combinar verticales).\n\n¿Por cuál de estas soluciones te gustaría empezar, o preferís que lo veamos 15 min un *martes* o un *jueves*?`,
      verticalSlug: null,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: detectedBudget,
      wantsHuman: false,
      isQualified: false,
    };
  }

  if (vertical) {
    const est = estimateMonthlyQuoteUsd(vertical, detectedVolume);
    return {
      reply: `Perfecto${greetName}, tengo todo anotado para *${vertical.name}*. Podemos avanzar de forma *fácil* con el *Piloto Garantizado de 14 días* ($1,500 USD) o plan mensual por resultado desde *$${est} USD/mes*.\n\n¿Te queda más cómodo reservar 15 min un *martes* o un *jueves* para ponerlo en marcha? Escribime el día o *"agendar"* y te confirmo ahora.`,
      verticalSlug: vertical.slug,
      companyName: detectedCompany,
      monthlyVolume: detectedVolume,
      estimatedBudgetUsd: est,
      wantsHuman: false,
      isQualified: true,
    };
  }

  return {
    reply: `${commaName}gracias por escribirme. En *Vektor IA* diseñamos soluciones de IA a medida para generar *ahorro* real y más ventas sin complicar a tu equipo.\n\nContame qué te gustaría resolver primero:\n• *#07* Detectar facturas duplicadas y errores de IVA (con prueba *gratis* en https://vektor-agents.cloud.run)\n• *#05* Atender clientes y cerrar ventas por WhatsApp 24/7\n• *#02* Optimizar pauta digital con control de presupuesto\n\nTambién podés escribir *"catalogo"* para ver las ${activeCatalog.length} soluciones o *"agendar"* para charlar 15 min.`,
    verticalSlug: null,
    companyName: detectedCompany,
    monthlyVolume: detectedVolume,
    estimatedBudgetUsd: detectedBudget,
    wantsHuman: false,
    isQualified: false,
  };
}

export async function processWhatsAppIncoming({
  adminDb,
  phone,
  contactName,
  text,
  persistToCrm = true,
}) {
  const cleanPhone = String(phone || 'demo').replace(/[^\d]/g, '').slice(0, 20) || 'demo';
  const now = new Date().toISOString();
  const liveCatalog = await getLiveCatalog(adminDb);

  let session = {
    phone: cleanPhone,
    contactName: contactName || `WhatsApp +${cleanPhone}`,
    verticalSlug: null,
    companyName: null,
    monthlyVolume: null,
    estimatedBudgetUsd: null,
    awaitingBookingSlot: false,
    offeredSlots: [],
    lastBookingId: null,
    turns: 0,
    history: [],
  };

  const sessionRef = adminDb ? adminDb.collection('whatsappSessions').doc(cleanPhone) : null;
  if (sessionRef) {
    try {
      const snap = await sessionRef.get();
      if (snap.exists) {
        const stored = snap.data();
        const ageMs = stored?.updatedAt ? Date.now() - Date.parse(stored.updatedAt) : 0;
        const isStaleGreeting = ageMs > 2 * 60 * 60 * 1000 && Boolean(detectGreetingOrSmallTalk(normalizeText(text)));
        if (!isStaleGreeting) {
          session = { ...session, ...stored };
          // Sanitize any legacy greeting accidentally stored as companyName (e.g. "Ola")
          if (session.companyName && NON_COMPANY_STARTERS.has(normalizeText(session.companyName))) {
            session.companyName = null;
          }
        }
      }
    } catch (err) {
      console.warn('[WhatsApp Agent] Session read skipped:', err.message);
    }
  }

  // 1. Autonomous Scheduling Engine takes priority whenever booking/rescheduling/picking a slot!
  let decision = null;
  let engine = 'knowledge-rules';
  let confirmedBooking = null;
  let nextAwaitingSlot = Boolean(session.awaitingBookingSlot);
  let nextOfferedSlots = Array.isArray(session.offeredSlots) ? session.offeredSlots : [];

  const bookingOutcome = await handleAutonomousScheduling({
    adminDb,
    phone: cleanPhone,
    contactName: contactName || session.contactName,
    userMessage: text,
    session,
    liveCatalog,
  });

  if (bookingOutcome.handled) {
    engine = 'autonomous-booking';
    confirmedBooking = bookingOutcome.booking || null;
    nextAwaitingSlot = Boolean(bookingOutcome.awaitingBookingSlot);
    nextOfferedSlots = bookingOutcome.offeredSlots || [];
    decision = {
      reply: bookingOutcome.reply,
      verticalSlug: session.verticalSlug || detectVerticalSlug(text) || null,
      companyName: session.companyName || null,
      monthlyVolume: session.monthlyVolume || null,
      estimatedBudgetUsd: session.estimatedBudgetUsd || null,
      wantsHuman: false,
      isQualified: true,
    };
  } else {
    nextAwaitingSlot = false;
    nextOfferedSlots = [];
    try {
      decision = await generateGeminiReply(text, session, liveCatalog);
      if (decision) engine = decision._engine || 'vertex-gemini-2.5-flash';
    } catch (err) {
      console.warn('[WhatsApp Agent] Gemini fallback to sales knowledge engine:', err.message);
    }
    if (!decision) {
      decision = generateDeterministicReply(text, session, liveCatalog);
    }
  }

  const resetCtx = Boolean(decision.resetContext);
  const nextVertical = resetCtx
    ? null
    : decision.verticalSlug || session.verticalSlug || 'ventas-atencion-cliente';
  const nextCompany = resetCtx
    ? null
    : decision.companyName || session.companyName || `Prospecto WhatsApp +${cleanPhone}`;
  const matchedAgent =
    liveCatalog.find((a) => a.slug === nextVertical) ||
    CATALOG_SEED.find((a) => a.slug === nextVertical) ||
    CATALOG_SEED[4];
  const nextBudget = Number(decision.estimatedBudgetUsd) || matchedAgent.baseMonthlyUsd;

  const updatedHistory = [
    ...(resetCtx ? [] : Array.isArray(session.history) ? session.history : []),
    { role: 'user', text: String(text).slice(0, 600), at: now },
    { role: 'agent', text: String(decision.reply).slice(0, 1000), at: now },
  ].slice(-14);

  const detectedEmail =
    (decision.contactEmail && extractEmail(decision.contactEmail)) ||
    extractEmail(text) ||
    session.contactEmail ||
    null;

  let quoteEmailSentTo = resetCtx ? null : session.quoteEmailSentTo || null;
  let quoteEmailJustSent = false;
  if (
    !resetCtx &&
    detectedEmail &&
    detectedEmail !== session.quoteEmailSentTo &&
    getEmailProviderStatus().configured
  ) {
    try {
      const emailRes = await sendCommercialQuoteEmail({
        to: detectedEmail,
        contactName: contactName || session.contactName,
        companyName: nextCompany,
        vertical: matchedAgent,
        estimatedMonthlyUsd: nextBudget,
        phone: cleanPhone,
        notes: updatedHistory
          .filter((m) => m.role === 'user')
          .map((m) => m.text)
          .join(' | '),
      });
      if (emailRes?.sent) {
        quoteEmailSentTo = detectedEmail;
        quoteEmailJustSent = true;
      }
    } catch (err) {
      console.warn('[WhatsApp Agent] Auto quote email failed:', err.message);
    }
  }

  const nextSession = {
    phone: cleanPhone,
    contactName: (contactName || session.contactName || `WhatsApp +${cleanPhone}`).slice(0, 120),
    contactEmail: resetCtx ? null : detectedEmail,
    quoteEmailSentTo,
    quoteSentAt: quoteEmailJustSent
      ? now
      : resetCtx
        ? null
        : session.quoteSentAt || null,
    quoteVerticalName: quoteEmailJustSent
      ? matchedAgent?.name || null
      : resetCtx
        ? null
        : session.quoteVerticalName || null,
    followUp48hSentAt: quoteEmailJustSent || resetCtx ? null : session.followUp48hSentAt || null,
    verticalSlug: resetCtx ? null : decision.verticalSlug || session.verticalSlug || null,
    companyName: resetCtx ? null : decision.companyName || session.companyName || null,
    monthlyVolume: resetCtx ? null : decision.monthlyVolume || session.monthlyVolume || null,
    estimatedBudgetUsd: resetCtx ? null : nextBudget,
    isQualified: resetCtx ? false : Boolean(decision.isQualified || session.isQualified),
    wantsHuman: resetCtx ? false : Boolean(decision.wantsHuman || session.wantsHuman),
    companyRegisteredNotified: resetCtx
      ? false
      : Boolean(decision.markCompanyNotified || session.companyRegisteredNotified),
    awaitingBookingSlot: nextAwaitingSlot,
    offeredSlots: nextOfferedSlots,
    lastBookingId: confirmedBooking ? confirmedBooking.id : session.lastBookingId || null,
    turns: resetCtx ? 1 : (session.turns || 0) + 1,
    history: updatedHistory,
    updatedAt: now,
  };

  if (sessionRef) {
    try {
      await sessionRef.set(nextSession, { merge: true });
    } catch (err) {
      console.warn('[WhatsApp Agent] Session write skipped:', err.message);
    }
  }

  const isDiscardedLead =
    decision.isCommercialLead === false || decision.leadScore === 'descartado';
  const passesCommercialGate =
    !isDiscardedLead &&
    Boolean(
      confirmedBooking ||
        decision.isCommercialLead === true ||
        decision.isQualified ||
        decision.wantsHuman ||
        detectedEmail
    );

  let crmProposalId = null;
  if (persistToCrm && adminDb && passesCommercialGate) {
    const proposalDocId = `wa_${cleanPhone}`;
    const propRef = adminDb.collection('proposals').doc(proposalDocId);
    try {
      const existingProp = await propRef.get();
      const summaryNotes = updatedHistory
        .filter((m) => m.role === 'user')
        .map((m) => m.text)
        .join(' | ')
        .slice(0, 1900);

      const status = confirmedBooking
        ? 'negociacion'
        : existingProp.exists && existingProp.data()?.status && existingProp.data().status !== 'nuevo'
          ? existingProp.data().status
          : decision.isQualified || decision.wantsHuman || decision.leadScore === 'alto'
            ? 'calificado'
            : 'nuevo';

      const scoreBadge =
        confirmedBooking || decision.leadScore === 'alto'
          ? '🔥 Interés alto'
          : '⚡ En evaluación';

      const baseAdminNote =
        existingProp.exists && existingProp.data()?.adminNotes
          ? existingProp.data().adminNotes
          : `${scoreBadge} · Agente WhatsApp (${engine}). Tel: +${cleanPhone}`;

      const emailNote = quoteEmailJustSent
        ? `✉️ Cotización enviada a ${detectedEmail} (BCC ${CENTRAL_EMAIL}) | `
        : '';

      const adminNotes = confirmedBooking
        ? `📅 Reunión confirmada: ${confirmedBooking.slotLabel} | Calendario: ${confirmedBooking.icsUrl} | ${emailNote}${baseAdminNote}`.slice(
            0,
            2000
          )
        : `${emailNote}${baseAdminNote}`.slice(0, 2000);

      const resolvedEmail =
        nextSession.contactEmail ||
        (existingProp.exists &&
          existingProp.data()?.contactEmail &&
          !String(existingProp.data().contactEmail).endsWith('@vektor-agents.cloud.run') &&
          existingProp.data().contactEmail) ||
        `wa.${cleanPhone}@vektor-agents.cloud.run`;

      await propRef.set(
        {
          ownerId: `whatsapp_${cleanPhone}`,
          contactName: nextSession.contactName.slice(0, 120),
          contactEmail: resolvedEmail,
          companyName: nextCompany.slice(0, 120),
          companySize: '11-50',
          country: cleanPhone.startsWith('598') ? 'Uruguay' : 'Otro (LATAM / Global)',
          selectedAgentIds: [matchedAgent.slug],
          pricingPreference: 'por_resultado',
          estimatedBudgetUsd: Math.round(nextBudget),
          projectedSavingsUsd: Math.round(nextBudget * 3.1),
          notes: `Canal WhatsApp (+${cleanPhone}): ${summaryNotes}`.slice(0, 2000),
          status,
          adminNotes,
          createdAt: existingProp.exists ? existingProp.data().createdAt : now,
          updatedAt: now,
        },
        { merge: true }
      );
      crmProposalId = proposalDocId;
    } catch (err) {
      console.warn('[WhatsApp Agent] CRM proposal upsert skipped:', err.message);
    }
  }

  return {
    reply: decision.reply,
    engine,
    verticalSlug: nextSession.verticalSlug,
    companyName: nextSession.companyName,
    monthlyVolume: nextSession.monthlyVolume,
    estimatedBudgetUsd: nextBudget,
    isQualified: nextSession.isQualified,
    wantsHuman: nextSession.wantsHuman,
    booking: confirmedBooking,
    crmProposalId,
  };
}

export async function sendWhatsAppMessage(toPhone, bodyText) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    return { sent: false, reason: 'missing_meta_credentials' };
  }

  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: String(toPhone).replace(/[^\d]/g, ''),
      type: 'text',
      text: {
        preview_url: true,
        body: String(bodyText).slice(0, 4000),
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Meta Graph API HTTP ${res.status}: ${errBody.slice(0, 300)}`);
  }
  const data = await res.json();
  return { sent: true, messageId: data?.messages?.[0]?.id || null };
}

export function getWhatsAppConfigStatus() {
  return {
    webhookUrl: 'https://vektor-agents.cloud.run/api/whatsapp/webhook',
    verifyTokenConfigured: Boolean(process.env.WHATSAPP_VERIFY_TOKEN),
    accessTokenConfigured: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
    phoneNumberIdConfigured: Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID),
    appSecretConfigured: Boolean(process.env.WHATSAPP_APP_SECRET),
    geminiConfigured: Boolean(
      process.env.VERTEX_ENABLED !== 'false' || process.env.GEMINI_API_KEY
    ),
    vertexAiEnabled: process.env.VERTEX_ENABLED !== 'false',
    vertexLocation: process.env.VERTEX_LOCATION || 'global',
    vertexModel: process.env.VERTEX_MODEL || 'gemini-3.5-flash-lite',
    knowledgeBaseLoaded: true,
    liveCatalogSync: true,
    autonomousBookingEnabled: true,
    readyForMetaLive: Boolean(
      process.env.WHATSAPP_VERIFY_TOKEN &&
        process.env.WHATSAPP_ACCESS_TOKEN &&
        process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
  };
}

export async function probeVertexAi() {
  if (process.env.VERTEX_ENABLED === 'false') {
    return { status: 'disabled', engine: null, error: null };
  }
  const vertexProject =
    process.env.VERTEX_PROJECT_ID ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCLOUD_PROJECT ||
    'complete-coyote-6lhpf';
  const vertexLocation = process.env.VERTEX_LOCATION || 'global';
  const primaryModel = process.env.VERTEX_MODEL || 'gemini-3.5-flash-lite';
  const candidateModels = [...new Set([primaryModel, 'gemini-3.8-flash'])];

  const accessToken = await getVertexAccessToken();
  if (!accessToken) {
    return { status: 'no_adc', engine: null, error: 'No OAuth token available in this environment' };
  }
  const host =
    vertexLocation === 'global'
      ? 'aiplatform.googleapis.com'
      : `${vertexLocation}-aiplatform.googleapis.com`;
  let lastError = null;
  for (const modelId of candidateModels) {
    try {
      const url = `https://${host}/v1/projects/${encodeURIComponent(vertexProject)}/locations/${encodeURIComponent(vertexLocation)}/publishers/google/models/${encodeURIComponent(modelId)}:generateContent`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Responde un saludo breve diciendo "ok".' }] }],
          generationConfig: {
            maxOutputTokens: 120,
            responseMimeType: 'application/json',
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = parseGeminiJsonResponse(data);
        if (parsed) {
          return { status: 'ready', engine: `vertex-${modelId}`, location: vertexLocation, error: null };
        }
      }
      const errText = await res.text().catch(() => '');
      lastError = `${modelId} HTTP ${res.status}: ${errText.slice(0, 160)}`;
    } catch (err) {
      lastError = `${modelId}: ${err.message}`;
    }
  }
  return { status: 'error', engine: null, location: vertexLocation, error: lastError };
}
