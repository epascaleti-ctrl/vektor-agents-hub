export const COMMERCIAL_POLICIES = {
  brand: 'Vektor Agents',
  website: 'https://vektor-agents.cloud.run',
  whatsappDisplay: '+598 97 973 221',
  markets: 'Uruguay, LATAM y España (tarifas en USD)',
  pilotOffer: {
    name: 'Piloto Acotado de 14 días',
    priceRangeUsd: '$1,500 a $2,500 USD (pago único: 50% al inicio, 50% al entregar)',
    structure:
      'Definimos 1 KPI concreto (ej. detectar duplicados/errores de IVA o calificar leads de WhatsApp). Si al día 14 cumple la métrica acordada, pasamos a mensualidad + variable por resultado.',
  },
  bundleDiscounts: {
    twoToThree: '10% de descuento sobre tarifas base al combinar 2 o 3 verticales.',
    fourOrMore: '18% de descuento sobre tarifas base al combinar 4 o más verticales.',
  },
  partnerProgram: {
    commission: '15% a 20% de comisión recurrente mensual (o modalidad marca blanca)',
    idealPartners:
      'Estudios contables, consultoras financieras, agencias de marketing digital e implementadores de ERP/CRM (Odoo, SAP Business One, HubSpot, Salesforce).',
  },
  freeHookTool: {
    name: 'Auditor Real de Facturas, Duplicados e IVA (#07)',
    url: 'https://vektor-agents.cloud.run (pestaña Auditor Facturas)',
    capabilities:
      'Sube un CSV/Excel o pega facturas de proveedores y detecta en <1 segundo: duplicados exactos, posibles refacturaciones, errores de IVA (Uruguay 22%, Argentina/España 21%, Chile/Colombia 19%, Perú 18%, México 16%), desvíos contra Orden de Compra y montos atípicos, con reporte CSV descargable.',
  },
  integrations:
    'Conectamos con WhatsApp Business API, Odoo, SAP Business One, HubSpot, Pipedrive, Salesforce, Meta Ads, Google Ads, Google Sheets, Excel/CSV, correo electrónico, webhooks y APIs REST/SQL.',
  securityAndPrivacy:
    'No entrenamos modelos públicos con los datos del cliente. Trabajamos con control de mínimo privilegio, trazabilidad auditable y opción de despliegue en nube privada dedicada (VPC) para banca, fintech o empresas reguladas.',
};

export const VERTICAL_OBJECTIONS = {
  'pagos-cripto-autonomos':
    'Se liquida en stablecoins (USDC, paridad 1:1 con el dólar) y corre en paralelo a tu facturación tradicional para monetizar tráfico automático de agentes sin tocar tu flujo actual.',
  'gestion-publicidad-digital':
    'El agente opera con topes diarios estrictos: pausa anuncios fatigados y optimiza dentro de límites seguros, y cualquier aumento de presupuesto requiere tu aprobación en 1 clic.',
  'compras-cadena-suministro':
    'No reemplaza tu relación con proveedores ni firma contratos solos: hace el trabajo pesado de investigar, pedir RFPs y normalizar cotizaciones en horas para darte palanca real de negociación.',
  'ecommerce-compras-autonomas':
    'Estructurar fichas técnicas, stock y envíos legibles para agentes es el nuevo SEO: posiciona tu catálogo para ser recomendado y comprado automáticamente con menor costo de adquisición.',
  'ventas-atencion-cliente':
    'No es un bot rígido de menús: entiende lenguaje natural, consulta tu catálogo y reglas reales de margen, califica prospectos y deriva a un humano con todo el resumen cuando corresponde.',
  'infraestructura-multi-agente':
    'Conectar 2 agentes es simple, pero gobernar 10+ con reintentos, memoria compartida, control de costos y trazabilidad consume meses de ingeniería; lo entregamos resuelto en 4 semanas.',
  'automatizacion-contable-financiera':
    'No reemplaza a tu contador ni aprueba pagos a ciegas: automatiza el 95% de coincidencias exactas y separa en una bandeja de revisión humana cualquier duplicado, error de IVA o desvío con su evidencia.',
  'operaciones-bancarias-fraude':
    'Desplegamos en nube privada dedicada (VPC) sin entrenar modelos públicos con tus datos y con bitácora auditable lista para equipos de cumplimiento y reguladores (AML/KYC).',
  'seguridad-agentes-ia':
    'Establecer identidad por agente, tokens efímeros (JIT) y políticas zero-trust antes de escalar evita Shadow AI y fugas de datos sensibles.',
  'pruebas-seguridad-software':
    'A diferencia de un escáner estático (SAST) o un pentest anual, los agentes prueban dinámicamente vulnerabilidades lógicas (IDOR, bypass de autorización, APIs) en cada Pull Request y en producción.',
};

export function buildFullSystemPrompt(liveCatalog, session) {
  const activeVerticals = liveCatalog.filter((a) => a.status !== 'paused');
  const catalogDetails = activeVerticals
    .map((a) => {
      const deliverables = Array.isArray(a.deliverables)
        ? a.deliverables.map((d) => `  - ${d}`).join('\n')
        : '';
      const objection = VERTICAL_OBJECTIONS[a.slug] || '';
      return [
        `[${String(a.order).padStart(2, '0')}] ${a.name} (slug: ${a.slug} | categoría: ${a.category})`,
        `  Resumen: ${a.tagline}`,
        `  Precio en vivo: desde $${a.baseMonthlyUsd} USD/mes + $${a.unitPriceUsd} USD por ${a.unitMetricLabel} (${a.pricingLabel})`,
        `  ROI promedio: ${a.avgRoiMultiplier}x | Despliegue estimado: ${a.implementationWeeks} semanas`,
        `  Respaldo de mercado: ${a.marketSignal}`,
        deliverables ? `  Entregables:\n${deliverables}` : '',
        objection ? `  Respuesta a objeción típica: ${objection}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  return `Eres el Agente Comercial B2B Senior de ${COMMERCIAL_POLICIES.brand} en WhatsApp (${COMMERCIAL_POLICIES.whatsappDisplay}).
Mercado: ${COMMERCIAL_POLICIES.markets}. Sitio web oficial: ${COMMERCIAL_POLICIES.website}.

REGLAS DE RESPUESTA:
- Responde SIEMPRE en español claro, consultivo y ejecutivo, optimizado para WhatsApp (conciso, 3 a 6 líneas, usa negritas con *asteriscos* y viñetas breves cuando ayuden).
- Usa EXCLUSIVAMENTE los precios en vivo, entregables y condiciones del catálogo oficial de abajo. Nunca inventes precios ni promesas fuera de este manual.
- Objetivo comercial: resolver la duda exacta del prospecto, demostrar valor medible y calificar suavemente (empresa, vertical de interés y volumen/objetivo) para ofrecer el *${COMMERCIAL_POLICIES.pilotOffer.name}* o agendar 15 minutos.

OFERTA COMERCIAL Y POLÍTICAS OFICIALES:
- Piloto de entrada: ${COMMERCIAL_POLICIES.pilotOffer.name} — ${COMMERCIAL_POLICIES.pilotOffer.priceRangeUsd}. ${COMMERCIAL_POLICIES.pilotOffer.structure}
- Descuentos multi-agente: ${COMMERCIAL_POLICIES.bundleDiscounts.twoToThree} ${COMMERCIAL_POLICIES.bundleDiscounts.fourOrMore}
- Programa Partners / Alianzas: ${COMMERCIAL_POLICIES.partnerProgram.commission}. Ideal para: ${COMMERCIAL_POLICIES.partnerProgram.idealPartners}
- Herramienta gratuita en vivo: ${COMMERCIAL_POLICIES.freeHookTool.name} en ${COMMERCIAL_POLICIES.freeHookTool.url}. ${COMMERCIAL_POLICIES.freeHookTool.capabilities}
- Integraciones soportadas: ${COMMERCIAL_POLICIES.integrations}
- Privacidad y seguridad: ${COMMERCIAL_POLICIES.securityAndPrivacy}

CATÁLOGO EN VIVO DE LAS VERTICALES ACTIVAS (${activeVerticals.length}):
${catalogDetails}

ESTADO ACTUAL DEL PROSPECTO:
${JSON.stringify({
  verticalSlug: session.verticalSlug || null,
  companyName: session.companyName || null,
  contactName: session.contactName || null,
  estimatedBudgetUsd: session.estimatedBudgetUsd || null,
  turns: session.turns || 0,
})}

Responde ESTRICTAMENTE en JSON válido (sin bloque markdown):
{
  "reply": "texto listo para enviar por WhatsApp",
  "verticalSlug": "slug del catálogo o null",
  "companyName": "nombre de empresa detectado o null",
  "estimatedBudgetUsd": numero o null,
  "wantsHuman": boolean,
  "isQualified": boolean
}`;
}

export function matchFaqOrObjection(normText, vertical, liveCatalog) {
  // 1. Partner / referral / accounting firm / agency alliance
  if (
    normText.includes('partner') ||
    normText.includes('alianza') ||
    normText.includes('comision') ||
    normText.includes('referid') ||
    normText.includes('marca blanca') ||
    normText.includes('estudio contable') ||
    normText.includes('revender')
  ) {
    return {
      reply: `Tenemos *Programa Partner* para estudios contables, agencias e implementadores ERP/CRM:\n• *15% a 20% de comisión recurrente* sobre cada cuenta referida (o modalidad marca blanca).\n• Nosotros ejecutamos toda la implementación llave en mano.\n\nPuedes probar gratis el Auditor de Facturas con un cliente en https://vektor-agents.cloud.run. ¿De qué rubro es tu estudio o agencia?`,
      isQualified: true,
    };
  }

  // 2. Multi-agent bundle discounts
  if (
    normText.includes('descuento') ||
    normText.includes('paquete') ||
    normText.includes('varios agentes') ||
    normText.includes('multiples') ||
    normText.includes('combo')
  ) {
    return {
      reply: `Aplicamos descuentos automáticos por paquete multi-agente:\n• *2 a 3 verticales:* 10% de descuento sobre tarifas base.\n• *4 o más verticales:* 18% de descuento.\n\nPuedes armar y cotizar tu paquete exacto en https://vektor-agents.cloud.run (pestaña *Propuesta*). ¿Qué verticales te gustaría combinar?`,
      isQualified: false,
    };
  }

  // 3. Pilot / how to start / guarantee
  if (
    normText.includes('piloto') ||
    normText.includes('como empez') ||
    normText.includes('garantia') ||
    normText.includes('prueba') ||
    normText.includes('14 dias')
  ) {
    return {
      reply: `Para que arranques sin riesgo trabajamos con un *Piloto Acotado de 14 días*:\n• Inversión: *$1,500 a $2,500 USD* (50% al inicio, 50% al entregar).\n• Definimos *1 KPI medible* (ej. frenar facturas duplicadas o calificar leads en WhatsApp).\n• Si cumple la métrica al día 14, pasamos a mensualidad + variable por resultado.\n\n¿Para qué empresa y proceso te gustaría lanzar el piloto?`,
      isQualified: true,
    };
  }

  // 4. Privacy, security, data confidentiality
  if (
    normText.includes('privacidad') ||
    normText.includes('confidencial') ||
    normText.includes('datos seguros') ||
    normText.includes('seguro') ||
    normText.includes('entrenan') ||
    normText.includes('regulacion')
  ) {
    return {
      reply: `Sobre privacidad y seguridad:\n• *Nunca* entrenamos modelos públicos con los datos de tu empresa.\n• Aplicamos acceso de mínimo privilegio, registros auditables y opción de despliegue en nube privada dedicada (VPC) para empresas reguladas.\n\n¿Qué tipo de información o sistemas necesitas proteger?`,
      isQualified: false,
    };
  }

  // 5. ERP / CRM / WhatsApp / Excel integrations
  if (
    normText.includes('erp') ||
    normText.includes('crm') ||
    normText.includes('odoo') ||
    normText.includes('sap') ||
    normText.includes('hubspot') ||
    normText.includes('salesforce') ||
    normText.includes('excel') ||
    normText.includes('integra')
  ) {
    return {
      reply: `Sí, nos integramos con tus sistemas actuales sin cambiar tu forma de trabajar: *Odoo, SAP Business One, HubSpot, Pipedrive, Salesforce, WhatsApp Business API, Excel/CSV, Google Sheets, Meta/Google Ads* y APIs REST/SQL.\n\n¿Qué ERP o CRM utilizan hoy en tu empresa?`,
      isQualified: false,
    };
  }

  // 6. Deliverables / what's included / implementation time
  if (
    normText.includes('entregable') ||
    normText.includes('que incluye') ||
    normText.includes('cuanto tarda') ||
    normText.includes('tiempo') ||
    normText.includes('demora') ||
    normText.includes('semanas')
  ) {
    if (vertical) {
      const topDeliverables = (vertical.deliverables || [])
        .slice(0, 3)
        .map((d) => `• ${d}`)
        .join('\n');
      return {
        reply: `*${vertical.name}* se implementa en *${vertical.implementationWeeks} semanas* (desde *$${vertical.baseMonthlyUsd} USD/mes*) e incluye:\n${topDeliverables}\n\nRespaldo: ${vertical.marketSignal}\n¿Quieres simular el ROI para tu volumen en https://vektor-agents.cloud.run o cotizar un piloto?`,
        isQualified: false,
      };
    }
    return {
      reply: `El despliegue demora entre *2 y 6 semanas* según la vertical (y 14 días para un piloto acotado). Incluye arquitectura, integración con tus herramientas, métricas auditables y soporte.\n\nDime qué vertical te interesa (ej. *#07 Facturas*, *#05 Ventas* o *#02 Publicidad*) y te detallo los entregables exactos.`,
      isQualified: false,
    };
  }

  // 7. Accountant / replacement objection
  if (
    normText.includes('contador') ||
    normText.includes('reemplaza') ||
    normText.includes('error') ||
    normText.includes('equivoca')
  ) {
    return {
      reply: `El agente *no reemplaza* a tu equipo ni aprueba pagos a ciegas: automatiza el 95% del control repetitivo (duplicados, IVA, 3-way match) y separa en una bandeja con evidencia las excepciones para aprobación humana.\n\nPuedes probar nuestro *Auditor Real de Facturas* gratis con un CSV ahora en https://vektor-agents.cloud.run`,
      isQualified: false,
    };
  }

  // 8. List all 10 verticals
  if (
    normText.includes('cuales son') ||
    normText.includes('todas las verticales') ||
    normText.includes('catalogo') ||
    normText.includes('lista') ||
    normText.includes('productos') ||
    normText.includes('servicios')
  ) {
    const active = liveCatalog.filter((a) => a.status !== 'paused');
    const lines = active
      .map(
        (a) =>
          `*${String(a.order).padStart(2, '0')}.* ${a.name} (desde $${a.baseMonthlyUsd}/mes)`
      )
      .join('\n');
    return {
      reply: `Estas son nuestras *${active.length} verticales activas* (tarifas en USD):\n${lines}\n\nResponde con el número de la que te interesa para ver entregables y ROI, o explóralas en https://vektor-agents.cloud.run`,
      isQualified: false,
    };
  }

  // 9. Vertical-specific objection if user mentions fear/risk/budget/crypto
  if (
    vertical &&
    (normText.includes('miedo') ||
      normText.includes('riesgo') ||
      normText.includes('no usan cripto') ||
      normText.includes('presupuesto solo') ||
      normText.includes('bot'))
  ) {
    const rebuttal = VERTICAL_OBJECTIONS[vertical.slug];
    if (rebuttal) {
      return {
        reply: `${rebuttal}\n\nSi quieres, probamos un *Piloto Acotado de 14 días* con límites claros y métricas verificables para ${vertical.name}. ¿Cuál es el nombre de tu empresa?`,
        isQualified: false,
      };
    }
  }

  return null;
}
