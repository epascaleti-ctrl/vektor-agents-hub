import crypto from 'node:crypto';
import { CATALOG_SEED } from '../shared/catalogData.js';
import {
  buildFullSystemPrompt,
  matchFaqOrObjection,
} from './salesKnowledgeBase.js';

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

function extractCompanyName(text) {
  const match = String(text || '').match(
    /(?:empresa|compa[ñn]ia|somos|trabajo en|de|para)\s+([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ0-9&.\- ]{2,40})/i
  );
  if (!match) return null;
  const candidate = match[1].trim().replace(/[.,;:!?]+$/, '');
  if (candidate.length < 2) return null;
  return candidate.slice(0, 120);
}

function extractBudgetUsd(text) {
  const match = String(text || '').match(/\$\s?(\d{3,6})|(\d{3,6})\s?(?:usd|dolares|dólares)/i);
  if (!match) return null;
  const raw = Number((match[1] || match[2] || '').replace(/[^\d]/g, ''));
  return Number.isFinite(raw) && raw > 0 ? raw : null;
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

async function generateGeminiReply(userMessage, session, liveCatalog) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const systemPrompt = buildFullSystemPrompt(liveCatalog, session);

  const historyText = (session.history || [])
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Cliente' : 'Agente'}: ${m.text}`)
    .join('\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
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
        temperature: 0.3,
        maxOutputTokens: 520,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed.reply !== 'string') {
    return null;
  }
  return parsed;
}

function generateDeterministicReply(userMessage, session, liveCatalog) {
  const norm = normalizeText(userMessage);
  const detectedSlug = detectVerticalSlug(userMessage) || session.verticalSlug || null;
  const detectedCompany = extractCompanyName(userMessage) || session.companyName || null;
  const detectedBudget = extractBudgetUsd(userMessage) || session.estimatedBudgetUsd || null;
  const wantsHuman =
    norm.includes('humano') ||
    norm.includes('persona') ||
    norm.includes('llamada') ||
    norm.includes('reunion') ||
    norm.includes('agendar');

  const activeCatalog = liveCatalog.filter((a) => a.status !== 'paused');
  const vertical = detectedSlug
    ? liveCatalog.find((a) => a.slug === detectedSlug) || null
    : null;

  // Check full sales knowledge base (objections, deliverables, partners, discounts, pilot, privacy, ERP, full list)
  const faqMatch = matchFaqOrObjection(norm, vertical, liveCatalog);
  if (faqMatch) {
    return {
      reply: faqMatch.reply,
      verticalSlug: detectedSlug,
      companyName: detectedCompany,
      estimatedBudgetUsd: detectedBudget || (vertical ? vertical.baseMonthlyUsd : 1500),
      wantsHuman,
      isQualified: Boolean(faqMatch.isQualified || session.isQualified),
    };
  }

  if (wantsHuman) {
    const refName = vertical ? vertical.name : 'agentes de IA a medida';
    return {
      reply: `Perfecto. Dejé tu solicitud marcada como prioritaria para *${refName}*${detectedCompany ? ` (${detectedCompany})` : ''}. Un especialista de Vektor Agents te escribirá por este mismo chat para coordinar 15 minutos y revisar un *Piloto Acotado de 14 días* ($1,500–$2,500 USD). Mientras tanto puedes simular tu ahorro exacto en https://vektor-agents.cloud.run`,
      verticalSlug: detectedSlug,
      companyName: detectedCompany,
      estimatedBudgetUsd: detectedBudget || (vertical ? vertical.baseMonthlyUsd : 1500),
      wantsHuman: true,
      isQualified: true,
    };
  }

  if (vertical && !detectedCompany) {
    const firstDeliverable = vertical.deliverables?.[0]
      ? `\nIncluye: ${vertical.deliverables[0]}.`
      : '';
    return {
      reply: `Excelente elección: *${vertical.name}*\n• Esquema: ${vertical.pricingLabel}\n• Tarifa actual: desde *$${vertical.baseMonthlyUsd} USD/mes* (ROI promedio ${vertical.avgRoiMultiplier}x · despliegue ${vertical.implementationWeeks} sem.)${firstDeliverable}\n\nPara prepararte un estimado exacto o un Piloto de 14 días, cuéntame: ¿cuál es el nombre de tu empresa y qué volumen mensual manejan?`,
      verticalSlug: vertical.slug,
      companyName: null,
      estimatedBudgetUsd: detectedBudget || vertical.baseMonthlyUsd,
      wantsHuman: false,
      isQualified: false,
    };
  }

  if (vertical && detectedCompany) {
    const budget = detectedBudget || vertical.baseMonthlyUsd;
    return {
      reply: `¡Gracias! Ya registré a *${detectedCompany}* para *${vertical.name}* (inversión estimada desde *$${budget} USD/mes*, despliegue en ${vertical.implementationWeeks} semanas).\n\n¿Prefieres arrancar con un *Piloto Acotado de 14 días* ($1,500–$2,500 USD) o coordinamos una llamada rápida de 15 min? También puedes probar el simulador ahora en https://vektor-agents.cloud.run`,
      verticalSlug: vertical.slug,
      companyName: detectedCompany,
      estimatedBudgetUsd: budget,
      wantsHuman: false,
      isQualified: true,
    };
  }

  if (norm.includes('precio') || norm.includes('costo') || norm.includes('cuanto')) {
    const v7 = activeCatalog.find((a) => a.slug === 'automatizacion-contable-financiera');
    const v5 = activeCatalog.find((a) => a.slug === 'ventas-atencion-cliente');
    const v2 = activeCatalog.find((a) => a.slug === 'gestion-publicidad-digital');
    return {
      reply: `En *Vektor Agents* atamos el precio a resultados medibles (pilotos de 14 días desde $1,500 USD y planes mensuales desde $890 USD):\n• *#07* Auditor de Facturas y Duplicados (desde $${v7?.baseMonthlyUsd ?? 1350}/mes)\n• *#05* Ventas B2B y Soporte WhatsApp (desde $${v5?.baseMonthlyUsd ?? 1100}/mes)\n• *#02* Publicidad Digital Autónoma (desde $${v2?.baseMonthlyUsd ?? 1450}/mes)\n• Descuentos multi-agente del *10% al 18%*.\n\n¿Cuál de estas áreas te gustaría automatizar primero?`,
      verticalSlug: null,
      companyName: detectedCompany,
      estimatedBudgetUsd: detectedBudget,
      wantsHuman: false,
      isQualified: false,
    };
  }

  return {
    reply: `¡Hola! Soy el asistente comercial de *Vektor Agents* (https://vektor-agents.cloud.run).\n\nImplementamos *${activeCatalog.length} verticales de agentes de IA* con precios ligados a resultados. Cuéntame qué quieres resolver primero:\n• *#07* Detectar facturas duplicadas y errores de IVA (auditor gratis en la web)\n• *#05* Calificar leads y atender ventas/soporte 24/7\n• *#02* Optimizar campañas de publicidad digital\n• Escribe *catalogo* para ver las 10 verticales, *piloto* o *partner* para alianzas.`,
    verticalSlug: null,
    companyName: detectedCompany,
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
    estimatedBudgetUsd: null,
    turns: 0,
    history: [],
  };

  const sessionRef = adminDb ? adminDb.collection('whatsappSessions').doc(cleanPhone) : null;
  if (sessionRef) {
    try {
      const snap = await sessionRef.get();
      if (snap.exists) {
        session = { ...session, ...snap.data() };
      }
    } catch (err) {
      console.warn('[WhatsApp Agent] Session read skipped:', err.message);
    }
  }

  let decision = null;
  let engine = 'knowledge-rules';
  try {
    decision = await generateGeminiReply(text, session, liveCatalog);
    if (decision) engine = 'gemini-2.5-flash';
  } catch (err) {
    console.warn('[WhatsApp Agent] Gemini fallback to sales knowledge engine:', err.message);
  }
  if (!decision) {
    decision = generateDeterministicReply(text, session, liveCatalog);
  }

  const nextVertical = decision.verticalSlug || session.verticalSlug || 'ventas-atencion-cliente';
  const nextCompany = decision.companyName || session.companyName || `Prospecto WhatsApp +${cleanPhone}`;
  const matchedAgent =
    liveCatalog.find((a) => a.slug === nextVertical) ||
    CATALOG_SEED.find((a) => a.slug === nextVertical) ||
    CATALOG_SEED[4];
  const nextBudget = Number(decision.estimatedBudgetUsd) || matchedAgent.baseMonthlyUsd;

  const updatedHistory = [
    ...(Array.isArray(session.history) ? session.history : []),
    { role: 'user', text: String(text).slice(0, 600), at: now },
    { role: 'agent', text: String(decision.reply).slice(0, 1000), at: now },
  ].slice(-14);

  const nextSession = {
    phone: cleanPhone,
    contactName: (contactName || session.contactName || `WhatsApp +${cleanPhone}`).slice(0, 120),
    verticalSlug: decision.verticalSlug || session.verticalSlug || null,
    companyName: decision.companyName || session.companyName || null,
    estimatedBudgetUsd: nextBudget,
    isQualified: Boolean(decision.isQualified || session.isQualified),
    wantsHuman: Boolean(decision.wantsHuman || session.wantsHuman),
    turns: (session.turns || 0) + 1,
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

  let crmProposalId = null;
  if (persistToCrm && adminDb && (decision.isQualified || decision.verticalSlug || nextSession.turns >= 2)) {
    const proposalDocId = `wa_${cleanPhone}`;
    const propRef = adminDb.collection('proposals').doc(proposalDocId);
    try {
      const existingProp = await propRef.get();
      const summaryNotes = updatedHistory
        .filter((m) => m.role === 'user')
        .map((m) => m.text)
        .join(' | ')
        .slice(0, 1900);

      const status =
        existingProp.exists && existingProp.data()?.status && existingProp.data().status !== 'nuevo'
          ? existingProp.data().status
          : decision.isQualified || decision.wantsHuman
            ? 'calificado'
            : 'nuevo';

      await propRef.set(
        {
          ownerId: `whatsapp_${cleanPhone}`,
          contactName: nextSession.contactName.slice(0, 120),
          contactEmail: `wa.${cleanPhone}@vektor-agents.cloud.run`,
          companyName: nextCompany.slice(0, 120),
          companySize: '11-50',
          country: cleanPhone.startsWith('598') ? 'Uruguay' : 'Otro (LATAM / Global)',
          selectedAgentIds: [matchedAgent.slug],
          pricingPreference: 'por_resultado',
          estimatedBudgetUsd: Math.round(nextBudget),
          projectedSavingsUsd: Math.round(nextBudget * 3.1),
          notes: `Canal WhatsApp (+${cleanPhone}): ${summaryNotes}`.slice(0, 2000),
          status,
          adminNotes:
            existingProp.exists && existingProp.data()?.adminNotes
              ? existingProp.data().adminNotes
              : `Captado automáticamente por Agente WhatsApp (${engine}). Tel: +${cleanPhone}`,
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
    estimatedBudgetUsd: nextBudget,
    isQualified: nextSession.isQualified,
    wantsHuman: nextSession.wantsHuman,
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
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    knowledgeBaseLoaded: true,
    liveCatalogSync: true,
    readyForMetaLive: Boolean(
      process.env.WHATSAPP_VERIFY_TOKEN &&
        process.env.WHATSAPP_ACCESS_TOKEN &&
        process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
  };
}
