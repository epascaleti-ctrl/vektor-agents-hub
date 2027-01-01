import fs from 'node:fs';

const GRAPH_VERSION = 'v21.0';
const BASE_URL = 'https://vektor-agents.cloud.run';
const DEFAULT_FB_PAGE_ID = process.env.FACEBOOK_PAGE_ID || '1167221399818795';

let DAILY_REELS_20 = [];
try {
  DAILY_REELS_20 = JSON.parse(
    fs.readFileSync(new URL('./dailyReelsQueue.json', import.meta.url), 'utf8')
  );
} catch {
  DAILY_REELS_20 = [];
}

let CAROUSELS_5 = [];
try {
  CAROUSELS_5 = JSON.parse(
    fs.readFileSync(new URL('./carouselsQueue.json', import.meta.url), 'utf8')
  );
} catch {
  CAROUSELS_5 = [];
}

function buildScheduledIso(daysAhead, uruguayHour = 11) {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(uruguayHour).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:00:00-03:00`;
}

export function getDefaultInstagramQueue() {
  return [
    {
      id: 'ig_reel_01_facturas',
      title: 'Reel #01 — Auditor de Facturas, Duplicados e IVA (#07)',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_01_auditor_facturas.mp4`,
      caption:
        '¿Sabés cuánta plata se escapa cada mes en facturas duplicadas o errores de IVA?\n\nCon Vektor IA (desarrollado por Vortex IA) auditás cientos de facturas en menos de 1 segundo sin reemplazar a tu contador: automatizamos el 95% del control repetitivo y dejamos listas las alertas con evidencia.\n\n🚀 Piloto Acotado de 14 días (estructura 10 + 4):\n• Días 1 al 10: relevamos tu negocio, juntamos info y entrenamos el agente a medida.\n• Días 11 al 14: 4 días de prueba real en vivo midiendo 1 KPI garantizado.\n\n👉 Probalo GRATIS hoy con tu Excel/CSV en: https://vektor-agents.cloud.run\n📲 O escribinos directo por WhatsApp: +598 97 973 221\n\n#VektorIA #VortexIA #AgentesIA #Automatizacion #Uruguay #Empresas #Finanzas #Contabilidad #IAparaEmpresas',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(1, 11),
      order: 1,
    },
    {
      id: 'ig_post_01_portada',
      title: 'Post #01 — 10 Verticales de Agentes IA 2027',
      mediaType: 'IMAGE',
      mediaUrl: `${BASE_URL}/marketing/post_01_portada_10_agentes.jpg`,
      caption:
        'Las empresas que crecen en 2027 no contratan "bots genéricos": implementan Agentes de IA que cobran por resultados medibles.\n\nEn Vektor IA (una plataforma de Vortex IA) tenés 10 verticales listas para operar en tu negocio:\n• #07 Auditoría de facturas, duplicados e IVA\n• #05 Ventas B2B y agenda autónoma en WhatsApp 24/7\n• #02 Optimización continua de publicidad digital\n• #03 Compras y proveedores · #08 Fraude bancario · #09/#10 Seguridad IA\n\n✅ Arrancá con Piloto de 14 días (10 días de relevamiento y armado + 4 días de prueba real en vivo).\n\n🔗 Explorá las 10 soluciones y calculá tu ROI gratis en https://vektor-agents.cloud.run\n📲 WhatsApp directo: +598 97 973 221\n\n#VektorIA #VortexIA #InteligenciaArtificial #AgentesIA #TransformacionDigital #Uruguay #LATAM',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(3, 11),
      order: 2,
    },
    {
      id: 'ig_reel_02_whatsapp',
      title: 'Reel #02 — Ventas y Agenda Autónoma 24/7 por WhatsApp (#05)',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_02_ventas_whatsapp_24_7.mp4`,
      caption:
        '¿Cuántos clientes se enfrían cuando respondés un WhatsApp 3 horas tarde?\n\nNuestro Agente Comercial de Vektor IA (por Vortex IA) atiende con empatía real, sigue TU propio manual de ventas, cotiza con precios en vivo y agenda reuniones automáticamente con invitación de calendario (.ics) — sin pasar por un humano.\n\n🧪 Piloto de 14 días:\n• Días 1 al 10: cargamos tu catálogo, reglas y manual de ventas.\n• Días 11 al 14: 4 días en vivo atendiendo y cerrando reuniones reales.\n\n📲 Probalo AHORA MISMO mandando "Hola" a nuestro WhatsApp oficial: +598 97 973 221\n🌐 https://vektor-agents.cloud.run\n\n#WhatsAppBusiness #VentasB2B #VektorIA #VortexIA #AgentesIA #AutomatizacionVentas #Uruguay',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(5, 11),
      order: 3,
    },
    {
      id: 'ig_post_02_auditor',
      title: 'Post #02 — Probá Gratis el Auditor de Facturas e IVA',
      mediaType: 'IMAGE',
      mediaUrl: `${BASE_URL}/marketing/post_02_auditor_facturas.jpg`,
      caption:
        'Subí un CSV o Excel de facturas de proveedores y detectá en menos de 1 segundo:\n✅ Facturas duplicadas exactas y posibles refacturaciones\n✅ Errores de IVA (Uruguay 22%, Argentina/España 21%, LATAM)\n✅ Desvíos contra Órdenes de Compra y montos atípicos\n✅ Reporte CSV descargable para tu equipo contable\n\nEs 100% gratis para probar ahora en https://vektor-agents.cloud.run (pestaña Auditor Facturas).\n\n¿Tenés un estudio contable o consultora? Preguntanos por nuestro Programa Partner (15% a 20% de comisión recurrente) al WhatsApp +598 97 973 221.\n\n#EstudiosContables #FinanzasCorporativas #VektorIA #VortexIA #Uruguay #Facturacion',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(7, 11),
      order: 4,
    },
    {
      id: 'ig_reel_03_10_agentes',
      title: 'Reel #03 — Cómo Monetizar y Escalar con 10 Agentes de IA',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_03_10_agentes_ia_2027.mp4`,
      caption:
        'Ahorro medible, más cierres y control total: así trabajan las 10 verticales de Vektor IA (desarrollado por Vortex IA).\n\n💡 Combiná 2 o 3 verticales y obtené 10% de descuento automático (18% con 4 o más).\n⏱️ Piloto de 14 días: 10 días de relevamiento/armado + 4 días de prueba real en vivo con 1 KPI garantizado.\n\nCalculá el retorno exacto para tu volumen en 30 segundos:\n🌐 https://vektor-agents.cloud.run\n📲 WhatsApp: +598 97 973 221\n\n#VektorIA #VortexIA #NegociosDigitales #ROI #AgentesIA #Innovacion #Uruguay #LATAM',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(9, 11),
      order: 5,
    },
    {
      id: 'ig_post_03_roi',
      title: 'Post #03 — Calculadora Interactiva de ROI 2027',
      mediaType: 'IMAGE',
      mediaUrl: `${BASE_URL}/marketing/post_03_calculadora_roi.jpg`,
      caption:
        'Antes de invertir en IA, mirá los números reales de tu empresa.\n\nEn la Calculadora ROI de Vektor IA (por Vortex IA) elegís tu vertical, cargás tu volumen mensual y ves al instante el ahorro neto estimado y el retorno anual en USD.\n\n👉 Simulá tu caso ahora en: https://vektor-agents.cloud.run\n📲 O agendá 15 min directo por WhatsApp: +598 97 973 221\n\n#ROI #Productividad #VektorIA #VortexIA #IA #EmpresasUruguay #LATAM',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(11, 11),
      order: 6,
    },
    {
      id: 'ig_reel_04_contables',
      title: 'Reel #04 — Estudios Contables Uruguay (Auditor IVA 22% + Partner 15–20%)',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_04_estudios_contables_uy.mp4`,
      caption:
        '¿Cuántas horas pierde tu estudio contable revisando facturas e IVA 22% a mano?\n\nCon Vektor IA (por Vortex IA) subís tu Excel/CSV y detectás duplicados, errores de IVA y desvíos en menos de 1 segundo — sin reemplazar al contador.\n\n🤝 Programa Partner Uruguay: 15% a 20% de comisión recurrente por cada empresa implementada.\n🚀 Piloto Acotado de 14 días (10 días relevamiento y armado + 4 días en vivo).\n\n👉 Probalo GRATIS en https://vektor-agents.cloud.run\n📲 WhatsApp directo: +598 97 973 221\n\n#EstudiosContables #ContadoresUruguay #IVA #VektorIA #VortexIA #AgentesIA #Uruguay #PyMEs',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(13, 11),
      order: 7,
    },
    {
      id: 'ig_reel_05_inmobiliarias',
      title: 'Reel #05 — Inmobiliarias Uruguay (WhatsApp 24/7 + Agenda de Visitas)',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_05_inmobiliarias_whatsapp_uy.mp4`,
      caption:
        'Cuando un interesado escribe a tu inmobiliaria a las 22 hs y nadie responde, ya coordinó visita con otra.\n\nNuestro Agente IA de WhatsApp 24/7 responde en segundos, filtra venta o alquiler, presupuesto, zona y garantía, envía cotización al correo y agenda visitas directo en tu calendario.\n\n🧪 Piloto Acotado de 14 días (10 días cargando tu catálogo + 4 días de prueba real en vivo).\n\n📲 Probalo AHORA MISMO mandando "Hola" al +598 97 973 221\n🌐 https://vektor-agents.cloud.run\n\n#InmobiliariasUruguay #RealEstateUY #Montevideo #PuntaDelEste #WhatsAppIA #VektorIA #VortexIA',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(15, 11),
      order: 8,
    },
    {
      id: 'ig_reel_06_clinicas',
      title: 'Reel #06 — Clínicas y Consultorios Uruguay (Turnos y Atención 24/7)',
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/reel_06_clinicas_turnos_whatsapp_uy.mp4`,
      caption:
        '¿Tu recepción colapsa con WhatsApps pidiendo turnos, horarios y precios?\n\nEl Agente IA de Vektor IA (por Vortex IA) atiende pacientes 24/7 con calidez, responde dudas frecuentes y coordina turnos automáticamente con invitación de calendario — sin perder consultas nocturnas.\n\n🚀 Piloto Acotado de 14 días (10 días de configuración con tus protocolos + 4 días reales en vivo).\n\n📲 Probalo hoy mandando "Hola" al +598 97 973 221\n🌐 https://vektor-agents.cloud.run\n\n#ClinicasUruguay #OdontologiaUY #MedicinaEstetica #SaludUruguay #WhatsAppIA #VektorIA #VortexIA',
      status: 'scheduled',
      scheduledAt: buildScheduledIso(17, 11),
      order: 9,
    },
    ...DAILY_REELS_20.map((r, idx) => ({
      id: r.id,
      title: r.title,
      mediaType: 'REELS',
      mediaUrl: `${BASE_URL}/marketing/${r.filename}`,
      caption: r.caption,
      status: 'scheduled',
      scheduledAt: buildScheduledIso(r.daysAhead || idx + 1, 11),
      order: r.order || 10 + idx,
    })),
    ...CAROUSELS_5.map((c, idx) => ({
      id: c.id,
      title: c.title,
      mediaType: 'CAROUSEL',
      mediaUrl: `${BASE_URL}/${c.carouselPaths[0]}`,
      carouselUrls: c.carouselPaths.map((p) => `${BASE_URL}/${p}`),
      caption: c.caption,
      status: 'scheduled',
      scheduledAt: buildScheduledIso(c.daysAhead || (idx + 1) * 4, 10),
      order: c.order || 31 + idx,
    })),
  ];
}

function getInstagramToken() {
  return process.env.INSTAGRAM_ACCESS_TOKEN || '';
}

export async function resolveInstagramAccount(accessToken = getInstagramToken()) {
  if (!accessToken) {
    return { connected: false, reason: 'missing_token', account: null };
  }

  const explicitId = process.env.INSTAGRAM_ACCOUNT_ID || '';
  if (explicitId) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(explicitId)}?fields=id,username,name,followers_count,media_count,profile_picture_url`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const data = await res.json();
    if (!res.ok || data?.error) {
      return {
        connected: false,
        reason: data?.error?.message || `HTTP ${res.status}`,
        account: null,
      };
    }
    return { connected: true, reason: null, account: data };
  }

  // Auto-discover linked Instagram Business Account via Facebook Pages
  const pagesRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/me/accounts?fields=id,name,instagram_business_account{id,username,name,followers_count,media_count,profile_picture_url}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const pagesData = await pagesRes.json();
  if (!pagesRes.ok || pagesData?.error) {
    return {
      connected: false,
      reason: pagesData?.error?.message || `HTTP ${pagesRes.status}`,
      account: null,
    };
  }

  const accounts = (pagesData?.data || [])
    .map((p) => ({
      pageId: p.id,
      pageName: p.name,
      ig: p.instagram_business_account || null,
    }))
    .filter((entry) => entry.ig?.id);

  if (accounts.length === 0) {
    return {
      connected: false,
      reason:
        'No se encontró ninguna Cuenta Profesional de Instagram vinculada a las Páginas de Facebook asignadas al token.',
      account: null,
    };
  }

  const targetHandle = (process.env.INSTAGRAM_USERNAME || 'vortexiauy4').toLowerCase();
  const preferred =
    accounts.find((a) => String(a.ig.username || '').toLowerCase() === targetHandle) ||
    accounts[0];

  return {
    connected: true,
    reason: null,
    account: {
      ...preferred.ig,
      pageId: preferred.pageId,
      pageName: preferred.pageName,
    },
  };
}

export async function getInstagramStatus() {
  const token = getInstagramToken();
  const resolved = token
    ? await resolveInstagramAccount(token).catch((err) => ({
        connected: false,
        reason: err.message,
        account: null,
      }))
    : { connected: false, reason: 'missing_token', account: null };

  return {
    targetHandle: `@${process.env.INSTAGRAM_USERNAME || 'vortexiauy4'}`,
    tokenConfigured: Boolean(token),
    accountIdConfigured: Boolean(process.env.INSTAGRAM_ACCOUNT_ID || resolved.account?.id),
    connected: resolved.connected,
    error: resolved.reason === 'missing_token' ? null : resolved.reason,
    account: resolved.account,
    cronConfigured: Boolean(process.env.MARKETING_CRON_SECRET),
  };
}

async function waitForContainerReady(creationId, accessToken, maxWaitMs = 55_000) {
  const started = Date.now();
  while (Date.now() - started < maxWaitMs) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(creationId)}?fields=status_code,status`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const data = await res.json();
    const code = String(data?.status_code || '').toUpperCase();
    if (code === 'FINISHED' || code === 'PUBLISHED') {
      return { ready: true, statusCode: code };
    }
    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new Error(
        `Instagram rechazó el procesamiento del archivo (${code}): ${data?.status || 'verifica formato/URL pública HTTPS'}`
      );
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error('Tiempo agotado esperando que Instagram procese el video/imagen.');
}

export async function publishToInstagramGraph(post, accessToken = getInstagramToken()) {
  if (!accessToken) {
    throw new Error('Falta configurar INSTAGRAM_ACCESS_TOKEN en Secret Manager.');
  }
  const resolved = await resolveInstagramAccount(accessToken);
  if (!resolved.connected || !resolved.account?.id) {
    throw new Error(
      resolved.reason || 'No se pudo resolver la cuenta de Instagram @vortexiauy4.'
    );
  }
  const igUserId = resolved.account.id;
  const mediaType = String(post.mediaType || 'IMAGE').toUpperCase();
  const caption = String(post.caption || '').slice(0, 2200);
  let creationId = null;

  if (mediaType === 'CAROUSEL' && Array.isArray(post.carouselUrls) && post.carouselUrls.length >= 2) {
    const childIds = [];
    for (const imgUrl of post.carouselUrls.slice(0, 10)) {
      const childRes = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}/media`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image_url: imgUrl, is_carousel_item: true }),
        }
      );
      const childData = await childRes.json();
      if (!childRes.ok || !childData?.id) {
        throw new Error(
          `Error creando lámina de carrusel: ${childData?.error?.message || `HTTP ${childRes.status}`}`
        );
      }
      childIds.push(childData.id);
    }

    const parentRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}/media`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          media_type: 'CAROUSEL',
          children: childIds.join(','),
          caption,
        }),
      }
    );
    const parentData = await parentRes.json();
    if (!parentRes.ok || !parentData?.id) {
      throw new Error(
        `Error creando contenedor de carrusel: ${parentData?.error?.message || `HTTP ${parentRes.status}`}`
      );
    }
    creationId = parentData.id;
    await waitForContainerReady(creationId, accessToken, 60_000);
  } else {
    const payload =
      mediaType === 'REELS'
        ? {
            media_type: 'REELS',
            video_url: post.mediaUrl,
            caption,
            share_to_feed: true,
          }
        : {
            image_url: post.mediaUrl,
            caption,
          };

    // 1. Create media container
    const createRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}/media`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );
    const createData = await createRes.json();
    if (!createRes.ok || !createData?.id) {
      throw new Error(
        `Error creando contenedor en Instagram: ${createData?.error?.message || `HTTP ${createRes.status}`}`
      );
    }
    creationId = createData.id;
    // 2. Wait for processing (mandatory for REELS, recommended for IMAGE)
    await waitForContainerReady(creationId, accessToken, mediaType === 'REELS' ? 135_000 : 25_000);
  }

  // 3. Publish container
  const pubRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}/media_publish`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ creation_id: creationId }),
    }
  );
  const pubData = await pubRes.json();
  if (!pubRes.ok || !pubData?.id) {
    throw new Error(
      `Error al publicar en Instagram: ${pubData?.error?.message || `HTTP ${pubRes.status}`}`
    );
  }

  // 4. Fetch live permalink
  let permalink = null;
  try {
    const linkRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(pubData.id)}?fields=id,permalink`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const linkData = await linkRes.json();
    permalink = linkData?.permalink || null;
  } catch {
    permalink = null;
  }

  return {
    mediaId: pubData.id,
    permalink,
    username: resolved.account.username || 'vortexiauy4',
  };
}

export async function ensureInstagramQueueSeeded(adminDb) {
  if (!adminDb) return getDefaultInstagramQueue();
  const col = adminDb.collection('instagramPosts');
  const existing = await col.get();
  const existingIds = new Set(existing.docs.map((d) => d.id));
  const seeds = getDefaultInstagramQueue();
  const missing = seeds.filter((item) => !existingIds.has(item.id));

  if (missing.length > 0) {
    const now = new Date().toISOString();
    const batch = adminDb.batch();
    for (const item of missing) {
      batch.set(col.doc(item.id), {
        ...item,
        publishedAt: null,
        igMediaId: null,
        permalink: null,
        lastError: null,
        createdAt: now,
        updatedAt: now,
      });
    }
    await batch.commit();
  }

  const refreshed = missing.length > 0 ? await col.get() : existing;
  return refreshed.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

async function publishToFacebookPageIfPermitted(post, accessToken = getInstagramToken()) {
  if (!accessToken || !DEFAULT_FB_PAGE_ID) return { crossposted: false, reason: 'missing_config' };
  try {
    const accountsRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/me/accounts?fields=id,name,access_token`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const accountsData = await accountsRes.json().catch(() => ({}));
    const page = (accountsData?.data || []).find((p) => String(p.id) === String(DEFAULT_FB_PAGE_ID));
    const pageToken = page?.access_token;
    if (!pageToken) return { crossposted: false, reason: 'page_token_unavailable' };

    const mediaType = String(post.mediaType || '').toUpperCase();
    if (mediaType === 'CAROUSEL' && Array.isArray(post.carouselUrls) && post.carouselUrls.length >= 2) {
      const attached = [];
      for (const imgUrl of post.carouselUrls.slice(0, 10)) {
        const upRes = await fetch(
          `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(DEFAULT_FB_PAGE_ID)}/photos`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${pageToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: imgUrl, published: false }),
          }
        );
        const upData = await upRes.json().catch(() => ({}));
        if (upRes.ok && upData?.id) {
          attached.push({ media_fbid: upData.id });
        }
      }
      if (attached.length === 0) {
        return { crossposted: false, reason: 'fb_carousel_upload_failed' };
      }
      const feedRes = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(DEFAULT_FB_PAGE_ID)}/feed`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${pageToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: String(post.caption || '').slice(0, 2200),
            attached_media: attached,
          }),
        }
      );
      const feedData = await feedRes.json().catch(() => ({}));
      if (!feedRes.ok || feedData?.error) {
        return { crossposted: false, reason: feedData?.error?.message || `HTTP ${feedRes.status}` };
      }
      return { crossposted: true, fbPostId: feedData.id || null };
    }

    const isVideo = mediaType === 'REELS';
    const endpoint = isVideo
      ? `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(DEFAULT_FB_PAGE_ID)}/videos`
      : `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(DEFAULT_FB_PAGE_ID)}/photos`;
    const body = isVideo
      ? { file_url: post.mediaUrl, description: String(post.caption || '').slice(0, 2200) }
      : { url: post.mediaUrl, caption: String(post.caption || '').slice(0, 2200) };

    const fbRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${pageToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const fbData = await fbRes.json().catch(() => ({}));
    if (!fbRes.ok || fbData?.error) {
      return {
        crossposted: false,
        reason: fbData?.error?.message || `HTTP ${fbRes.status}`,
      };
    }
    return { crossposted: true, fbPostId: fbData.id || fbData.post_id || null };
  } catch (err) {
    return { crossposted: false, reason: err.message };
  }
}

function buildAutoCommentReply(commentText, username) {
  const lower = String(commentText || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const mention = username ? `@${username} ` : '';

  if (/\b(prompts?|plantillas?|recursos?|gratis|kit)\b/.test(lower)) {
    return `${mention}¡Listo! 🎁 Acá tenés el Pack de 25 Prompts IA + plantillas gratis para descargar ahora mismo: https://vektor-agents.cloud.run/recursos — Seguinos en @vortexiauy4 que subimos kits nuevos cada semana 🙌`;
  }
  if (/\b(guia|whatsapp|guiones?|seguimiento)\b/.test(lower)) {
    return `${mention}¡Acá va! 📲 Descargá gratis la Guía y Guiones de WhatsApp 24/7 + seguimiento 48 h en https://vektor-agents.cloud.run/recursos o probá el Agente IA en vivo mandando 'Hola' al +598 97 973 221 ⚡`;
  }
  if (/\b(auditor|factura|facturas|iva|contable)\b/.test(lower)) {
    return `${mention}¡Hola! 🙌 Bajá la plantilla CSV y probá el Auditor de Facturas e IVA 100% gratis en https://vektor-agents.cloud.run/recursos (o escribinos al WhatsApp +598 97 973 221).`;
  }
  if (/\b(partner|socio|comision|alianza)\b/.test(lower)) {
    return `${mention}¡Genial! 🤝 Nuestro Programa Partner ofrece 15% a 20% de comisión recurrente mensual en USD. Escribinos 'Partner' al WhatsApp +598 97 973 221 o a vortexiauy@gmail.com y te enviamos el kit.`;
  }
  if (/\b(piloto|precio|costo|cotizacion|cuanto|presupuesto)\b/.test(lower)) {
    return `${mention}¡Hola! 🚀 Trabajamos con Piloto Acotado de 14 días (10 días de armado + 4 en vivo). Escribí 'Hola' a nuestro WhatsApp IA +598 97 973 221 y recibís cotización al instante en tu correo.`;
  }
  if (/\b(demo|ia|info|informacion|quiero|interesa|hola)\b/.test(lower)) {
    return `${mention}¡Hola! ⚡ Probá nuestro Agente IA en vivo mandando 'Hola' al WhatsApp +598 97 973 221 o bajá nuestros recursos gratis en https://vektor-agents.cloud.run/recursos 🙌`;
  }
  return null;
}

export async function runInstagramCommentAutoReplies(adminDb, accessToken = getInstagramToken()) {
  if (!accessToken) {
    return { ok: false, reason: 'missing_token', checkedMedia: 0, replied: 0, results: [] };
  }
  const resolved = await resolveInstagramAccount(accessToken);
  if (!resolved.connected || !resolved.account?.id) {
    return { ok: false, reason: resolved.reason || 'ig_not_connected', checkedMedia: 0, replied: 0, results: [] };
  }
  const igUserId = resolved.account.id;
  const ownUsername = String(resolved.account.username || 'vortexiauy4').toLowerCase();

  const mediaRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(igUserId)}/media?fields=id,permalink&limit=12`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const mediaData = await mediaRes.json().catch(() => ({}));
  if (!mediaRes.ok || mediaData?.error) {
    return {
      ok: false,
      reason: mediaData?.error?.message || `HTTP ${mediaRes.status}`,
      checkedMedia: 0,
      replied: 0,
      results: [],
    };
  }

  const mediaItems = mediaData.data || [];
  const results = [];
  let permissionMissing = false;
  const nowIso = new Date().toISOString();

  for (const media of mediaItems) {
    const cRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(media.id)}/comments?fields=id,text,username,timestamp&limit=25`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const cData = await cRes.json().catch(() => ({}));
    if (!cRes.ok || cData?.error) {
      const msg = cData?.error?.message || `HTTP ${cRes.status}`;
      if (/permission|(#10)|(#200)|instagram_manage_comments/i.test(msg)) {
        permissionMissing = true;
        break;
      }
      continue;
    }

    for (const comment of cData.data || []) {
      const author = String(comment.username || '').toLowerCase();
      if (!comment.id || author === ownUsername) continue;

      const replyMessage = buildAutoCommentReply(comment.text, comment.username);
      if (!replyMessage) continue;

      if (adminDb) {
        const logRef = adminDb.collection('instagramCommentReplies').doc(String(comment.id));
        const seen = await logRef.get().catch(() => null);
        if (seen && seen.exists) continue;
      }

      const rRes = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(comment.id)}/replies`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: replyMessage }),
        }
      );
      const rData = await rRes.json().catch(() => ({}));
      if (!rRes.ok || rData?.error) {
        const msg = rData?.error?.message || `HTTP ${rRes.status}`;
        if (/permission|(#10)|(#200)|instagram_manage_comments/i.test(msg)) {
          permissionMissing = true;
          break;
        }
        results.push({ ok: false, commentId: comment.id, username: comment.username, error: msg });
        continue;
      }

      if (adminDb) {
        await adminDb
          .collection('instagramCommentReplies')
          .doc(String(comment.id))
          .set({
            commentId: comment.id,
            mediaId: media.id,
            username: comment.username || null,
            text: String(comment.text || '').slice(0, 400),
            replyId: rData.id || null,
            replyMessage,
            repliedAt: nowIso,
          });
      }
      results.push({ ok: true, commentId: comment.id, username: comment.username, replyId: rData.id || null });
    }
    if (permissionMissing) break;
  }

  return {
    ok: !permissionMissing,
    needsPermission: permissionMissing ? 'instagram_manage_comments' : null,
    checkedMedia: mediaItems.length,
    replied: results.filter((r) => r.ok).length,
    results,
  };
}

export async function publishQueueItemById(adminDb, postId) {
  if (!adminDb) throw new Error('Firestore no disponible.');
  const ref = adminDb.collection('instagramPosts').doc(postId);
  const snap = await ref.get();
  if (!snap.exists) {
    const err = new Error('Publicación no encontrada en la cola.');
    err.status = 404;
    throw err;
  }
  const post = { id: snap.id, ...snap.data() };
  const now = new Date().toISOString();
  try {
    const published = await publishToInstagramGraph(post);
    const fb = await publishToFacebookPageIfPermitted(post);
    await ref.update({
      status: 'published',
      igMediaId: published.mediaId,
      permalink: published.permalink,
      fbPostId: fb.fbPostId || null,
      fbCrosspostStatus: fb.crossposted ? 'published' : fb.reason || 'skipped',
      publishedAt: now,
      lastError: null,
      updatedAt: now,
    });
    return { ok: true, id: postId, ...published, facebook: fb };
  } catch (err) {
    const errMsg = String(err.message || err).slice(0, 500);
    const retries = Number(post.retryCount || 0);
    const isTransient = /tiempo agotado|timeout|temporar|try again|please retry|500|502|503|504/i.test(errMsg);
    if (isTransient && retries < 3) {
      await ref.update({
        status: 'scheduled',
        retryCount: retries + 1,
        lastError: `Reintento ${retries + 1}/3 pendiente: ${errMsg}`,
        updatedAt: now,
      });
    } else {
      await ref.update({
        status: 'failed',
        retryCount: retries + 1,
        lastError: errMsg,
        updatedAt: now,
      });
    }
    throw err;
  }
}

export async function runDueScheduledInstagramPosts(adminDb) {
  if (!adminDb) return { checked: 0, published: 0, results: [] };
  await ensureInstagramQueueSeeded(adminDb);
  const snap = await adminDb
    .collection('instagramPosts')
    .where('status', '==', 'scheduled')
    .get();
  const nowMs = Date.now();
  const due = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((p) => p.scheduledAt && Date.parse(p.scheduledAt) <= nowMs)
    .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))
    .slice(0, 2); // Publish at most 2 per cron tick to respect Meta rate limits

  const results = [];
  for (const item of due) {
    try {
      const r = await publishQueueItemById(adminDb, item.id);
      results.push(r);
    } catch (err) {
      results.push({ ok: false, id: item.id, error: err.message });
    }
  }
  return {
    checked: snap.size,
    due: due.length,
    published: results.filter((r) => r.ok).length,
    results,
  };
}
