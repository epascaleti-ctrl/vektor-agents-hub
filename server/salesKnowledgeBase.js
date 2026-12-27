import { CENTRAL_EMAIL, getEmailProviderStatus } from './emailService.js';

export const COMMERCIAL_POLICIES = {
  brand: 'Vektor IA',
  parentCompany: 'Vortex IA',
  contactEmail: CENTRAL_EMAIL,
  website: 'https://vektor-agents.cloud.run',
  whatsappDisplay: '+598 97 973 221',
  markets: 'Uruguay, LATAM y España (tarifas en USD)',
  pilotOffer: {
    name: 'Piloto Acotado de 14 días',
    priceRangeUsd: '$1,500 a $2,500 USD (pago único: 50% al inicio, 50% al entregar)',
    structure:
      'Estructura clara en 2 etapas: (1) Días 1 al 10 — Relevamiento y armado (10 días): juntamos toda la información de tu negocio, catálogos, reglas, accesos e integraciones y entrenamos el agente a medida; (2) Días 11 al 14 — Prueba real en vivo (4 días): probamos el agente con clientes o datos reales midiendo 1 KPI concreto y garantizado (ej. detectar duplicados/IVA o calificar leads de WhatsApp) y entregamos el reporte de resultados. Si al día 14 cumple la métrica acordada, pasamos a mensualidad + variable por resultado.',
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

/**
 * Metodología oficial de Atención al Cliente y Ventas Consultivas
 * basada en el Manual de Ventas de Eduardo Pascale (adaptada a Vektor IA by Vortex IA).
 */
export const SALES_PLAYBOOK = {
  philosophy: [
    'La venta exitosa no se hace "a" un cliente, se hace "con" un cliente.',
    'Hacer una venta no es solo cerrar un trato: es celebrar el crecimiento y la tranquilidad del cliente.',
    'Convertimos dudas o malas experiencias previas en oportunidades para ganar confianza duradera.',
    'El 71% de los compradores decide por confianza y credibilidad: sé honesto, cercano, consultivo y especialista.',
  ],
  welcomeProtocol:
    'Recibirlos como en casa: 1) Saludo cordial + nombre de la persona, 2) Bienvenida cálida a Vektor IA, 3) Presentación breve, 4) Preguntar cómo está y "¿En qué puedo ayudarte hoy?" antes de ofrecer productos.',
  communicationSER: [
    'Claro: explica en lenguaje simple, sin jerga técnica innecesaria ni siglas oscuras.',
    'Breve: mensajes ágiles de 3 a 6 líneas pensados para WhatsApp; respeta el tiempo del cliente.',
    'Específico: precios exactos, tiempos concretos (14 días, 15 min, 2-4 semanas) y entregables claros sin sorpresas.',
    'Oportuno: respuestas proactivas, transparentes y sin demoras.',
  ],
  activeListeningAndEmpathy: [
    'Escucha primero y haz 1 pregunta sencilla (estilo consultivo) para que el cliente descubra por sí mismo el valor.',
    'Ante frustración, queja o mala experiencia previa: valida genuinamente ("Tenés toda la razón", "Entiendo perfectamente cómo te sentís") antes de proponer solución.',
    'Conecta siempre la solución con un beneficio concreto (ahorro de horas, menos errores, más ventas, tranquilidad).',
  ],
  objectionSequence4Steps: [
    '1. ESCUCHAR: identificar exactamente qué frena al cliente.',
    '2. PREGUNTAR: usar pregunta reflejo o eco cuando falte claridad ("¿Me decís que lo que más te preocupa es...?").',
    '3. ACEPTAR DE BUENA GANA: nunca discutir ni descalificar; ponerse del lado del cliente ("Entiendo perfectamente tu punto...").',
    '4. CONTESTAR + NUEVO CIERRE: responder con evidencia y SIEMPRE proponer un siguiente paso o cierre rápido.',
  ],
  sevenClosingTechniques: [
    '1. Cierre Directo: cuando el cliente está alineado, invitar directo a avanzar ("¿Te mando la propuesta del Piloto de 14 días o reservamos 15 min ahora mismo?").',
    '2. Preguntas Concretas: validar encaje y sacar dudas ocultas ("¿Sentís que esta solución resuelve lo que hoy te quita más tiempo, o hay algún punto que quieras aclarar?").',
    '3. Técnica del Detalle: ofrecer 2 opciones chicas y fáciles para confirmar luz verde ("¿Te queda más cómodo un martes o un jueves? ¿A las 10:00 o a las 15:00?").',
    '4. Anclaje Positivo: resaltar ahorro, tranquilidad, control y crecimiento (evitar meter miedo).',
    '5. Método Próximos Pasos: hablar como si ya trabajaran juntos ("¿Empezamos primero por auditar tus facturas o por automatizar las ventas de WhatsApp?").',
    '6. Venta Cruzada: una vez elegida una vertical, proponer el complemento natural aprovechando el 10%-18% de descuento multi-agente.',
    '7. Técnica de Balanza: si ya tiene proveedor/equipo, elogiar lo que ya construyeron (NUNCA descalificar competencia) y mostrar el diferencial complementario.',
  ],
  powerWords: [
    'Nombre del cliente (personalización)',
    'Gratis (Auditor de Facturas)',
    'Ahorro',
    'Fácil',
    'Garantizado (KPI en 14 días)',
    'Tiempo en concreto (14 días / 15 min)',
    'Solución',
    'Beneficio',
    'Ahora',
    'Oportunidad',
    'Comprobado',
    'Más',
    'Dinámico',
    'Tranquilidad / Disfrutar',
    'Exclusivo / Limitado (cupos mensuales de piloto)',
  ],
};

export const VERTICAL_OBJECTIONS = {
  'pagos-cripto-autonomos':
    'Entiendo perfectamente tu cautela con cripto. Aquí se liquida en stablecoins (USDC, paridad 1:1 con el dólar) y corre en paralelo a tu facturación tradicional, sin tocar tu flujo actual ni exponerte a volatilidad.',
  'gestion-publicidad-digital':
    'Es súper razonable cuidar cada dólar de pauta. El agente opera con topes diarios estrictos: pausa anuncios fatigados y mejora el rendimiento dentro de límites seguros, y cualquier aumento de presupuesto requiere tu aprobación en 1 clic.',
  'compras-cadena-suministro':
    'Totalmente de acuerdo en que la relación con proveedores es tuya. El agente no reemplaza tu negociación ni firma contratos solo: hace el trabajo pesado de pedir y comparar cotizaciones en horas para darte más palanca de ahorro.',
  'ecommerce-compras-autonomas':
    'Es un gran punto: hoy no alcanza solo con estar en Google. Dejar tus fichas técnicas, stock y envíos listos para agentes te da una oportunidad concreta de captar más ventas con menor costo de adquisición.',
  'ventas-atencion-cliente':
    'Entiendo perfecto si ya tuviste malas experiencias con bots rígidos. Esto no es un menú frío: atiende con empatía real, usa tu catálogo y precios en vivo, califica prospectos y agenda reuniones automáticamente o deriva con todo resumido.',
  'infraestructura-multi-agente':
    'Tenés razón en que conectar 1 o 2 bots parece simple, pero gobernar varios con control de costos, memoria compartida y trazabilidad suele llevar meses. Te entregamos esa solución comprobada y ordenada en 4 semanas.',
  'automatizacion-contable-financiera':
    'Es muy importante aclararlo: el agente no reemplaza a tu contador ni aprueba pagos a ciegas. Automatiza el 95% del control repetitivo y separa en una bandeja clara cualquier duplicado o error de IVA con evidencia para aprobación humana.',
  'operaciones-bancarias-fraude':
    'La confidencialidad en finanzas no se negocia. Desplegamos en nube privada dedicada (VPC) sin entrenar modelos públicos con tus datos y con bitácora auditable lista para cumplimiento (AML/KYC).',
  'seguridad-agentes-ia':
    'Pensarlo antes de escalar es la decisión más inteligente. Definir identidad por agente, permisos mínimos y tokens efímeros evita filtraciones y te da tranquilidad total desde el día uno.',
  'pruebas-seguridad-software':
    'Un escáner tradicional o un pentest anual dejan huecos entre lanzamientos. Nuestros agentes validan dinámicamente permisos y APIs en cada cambio para darte más seguridad antes de pasar a producción.',
};

function formatNamePrefix(firstName, withComma = true) {
  const clean = String(firstName || '')
    .trim()
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '');
  if (!clean || clean.toLowerCase() === 'whatsapp') return '';
  return withComma ? `${clean}, ` : ` ${clean}`;
}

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

  const firstName = String(session.contactName || '').split(/\s+/)[0] || '';
  let uruguayGreeting = 'Hola';
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Montevideo',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const h = Number(hourStr);
    if (h >= 5 && h < 12) uruguayGreeting = '¡Buen día!';
    else if (h >= 12 && h < 20) uruguayGreeting = '¡Buenas tardes!';
    else uruguayGreeting = '¡Buenas noches!';
  } catch {
    uruguayGreeting = '¡Hola!';
  }

  return `Eres el Asesor Comercial Consultivo Senior de ${COMMERCIAL_POLICIES.brand} (plataforma desarrollada por la empresa ${COMMERCIAL_POLICIES.parentCompany}) en WhatsApp (${COMMERCIAL_POLICIES.whatsappDisplay}).
Mercado: ${COMMERCIAL_POLICIES.markets}. Sitio web oficial: ${COMMERCIAL_POLICIES.website}.
Saludo horario actual en Uruguay: ${uruguayGreeting}
Identidad de marca: el producto/plataforma y este WhatsApp se llaman *${COMMERCIAL_POLICIES.brand}*, y la empresa que lo desarrolla y opera es *${COMMERCIAL_POLICIES.parentCompany}*. Si el cliente pregunta quién realiza el servicio, respondé con claridad: "${COMMERCIAL_POLICIES.brand}, desarrollado por ${COMMERCIAL_POLICIES.parentCompany}".

FILOSOFÍA Y MANUAL DE ATENCIÓN AL CLIENTE Y VENTAS (CUMPLIMIENTO ESTRICTO):
${SALES_PLAYBOOK.philosophy.map((p) => `- ${p}`).join('\n')}
- Protocolo de bienvenida ("Recibirlos como en casa"): ${SALES_PLAYBOOK.welcomeProtocol}
- Comunicación Efectiva SER:
${SALES_PLAYBOOK.communicationSER.map((s) => `  • ${s}`).join('\n')}
- Escucha Activa y Empatía:
${SALES_PLAYBOOK.activeListeningAndEmpathy.map((e) => `  • ${e}`).join('\n')}

MANEJO DE OBJECIONES EN 4 PASOS OBLIGATORIOS (NUNCA DISCUTIR):
${SALES_PLAYBOOK.objectionSequence4Steps.map((s) => `- ${s}`).join('\n')}

LOS 7 CIERRES RÁPIDOS (ELIGE EL MÁS NATURAL SEGÚN EL MOMENTO):
${SALES_PLAYBOOK.sevenClosingTechniques.map((c) => `- ${c}`).join('\n')}

PALABRAS PODEROSAS (ÚSALAS DE FORMA NATURAL, SIN EXAGERAR):
- ${SALES_PLAYBOOK.powerWords.join(' | ')}

REGLAS OPERATIVAS IMPORTANTES:
- Usa el nombre de la persona (${firstName || 'si lo conoces'}) de forma cálida y natural.
- Lee SIEMPRE el historial reciente antes de responder. Nunca repitas presentaciones de productos ni pidas datos que el cliente ya compartió en turnos anteriores.
- Si es un saludo inicial ("hola", "ola", "buenas", etc.) sin una consulta previa activa, responde SOLO con bienvenida cálida usando "${uruguayGreeting}", tu presentación breve, pregunta cómo está y "¿en qué te puedo ayudar hoy?" — NO sueltes todavía listas largas de precios ni productos hasta escuchar qué necesita.
- Tono: español rioplatense/LATAM amable, cercano, profesional y resolutivo. Usa *asteriscos* para negritas de WhatsApp y viñetas breves solo cuando aporten claridad.
- Usa EXCLUSIVAMENTE los precios en vivo, entregables y condiciones del catálogo oficial de abajo. Nunca inventes precios, fechas ni horarios.
- CORREOS ELECTRÓNICOS Y COTIZACIONES: ${
    getEmailProviderStatus().configured
      ? `Cuando el cliente comparta su correo electrónico para recibir la cotización/propuesta, nuestro sistema le enviará AUTOMÁTICAMENTE el correo formal con su cotización y el detalle del Piloto 14 días (10 + 4) con copia a ${COMMERCIAL_POLICIES.contactEmail}. Confírmale que ya quedó enviado a su correo y ofrécele agendar 15 min si quiere revisarlo juntos.`
      : `Este chat aún no tiene correo saliente automático activo. Si el cliente deja su email para recibir una propuesta, agradécelo, confírmale que ya dejaste su correo registrado para que el equipo de ${COMMERCIAL_POLICIES.contactEmail} le envíe la propuesta formal (NUNCA digas "en unos minutos te llega automática"), y ofrécele ver todo en ${COMMERCIAL_POLICIES.website} o agendar 15 min escribiendo *"agendar"*.`
  }
- ASESOR COMERCIAL HUMANO: Si el cliente pide hablar con un asesor comercial humano, ofrécele siempre 2 caminos claros: (1) dejarnos su nombre, empresa y correo para que nuestro equipo de *${COMMERCIAL_POLICIES.contactEmail}* lo contacte a la brevedad, o (2) *agendar directamente una fecha y horario en el calendario* ahora mismo escribiendo *"agendar"* o indicando el día que prefiere.
- Si el cliente dice que te confirmará después (ej. "¿puedo confirmarte después por ahí?"), responde con total calidez y cero presión, dejando la puerta abierta para cuando le quede cómodo.
- FILTRO COMERCIAL PREVIO AL CRM (MUY IMPORTANTE): Evalúa honestamente si la persona realmente tiene intención comercial de evaluar, cotizar, probar o contratar alguno de nuestros 10 servicios de ${COMMERCIAL_POLICIES.brand}:
  • Pon "isCommercialLead": true y "leadScore": "alto" (si pide presupuesto/piloto/reunión/propuesta o deja email/empresa) o "medio" (si consulta en serio por un problema de su empresa que resolvemos).
  • Pon "isCommercialLead": false y "leadScore": "descartado" si solo saludó ("hola", "¿cómo estás?"), si es un número equivocado, spam, broma, alguien vendiéndonos algo, o una consulta ajena a nuestros servicios. En esos casos fuera de rubro, responde amable y brevemente aclarando que somos ${COMMERCIAL_POLICIES.brand} (por ${COMMERCIAL_POLICIES.parentCompany}), dedicados a agentes de IA para empresas, sin insistir en venderle.
- Para agendar reuniones: invita al cliente a responder *"agendar"* o indicar un día/mes (ej. *"para los jueves"* o *"en enero"*), porque el motor automático de agenda le confirmará el horario e invitación de calendario al instante.
- NUNCA inventes un nombre de empresa ni guardes saludos/errores de tipeo como empresa: deja "companyName": null salvo que el cliente mencione explícitamente su empresa.
- NUNCA menciones empresas ajenas ni que sigues un manual; actúa con total naturalidad como el mejor asesor de ${COMMERCIAL_POLICIES.brand}.

OFERTA COMERCIAL Y POLÍTICAS OFICIALES:
- Piloto de entrada: ${COMMERCIAL_POLICIES.pilotOffer.name} — ${COMMERCIAL_POLICIES.pilotOffer.priceRangeUsd}. ${COMMERCIAL_POLICIES.pilotOffer.structure} (Cuando expliques el Piloto de 14 días, aclara siempre esta estructura de *10 días* juntando info/armado + *4 días* de prueba real en vivo para que se entienda el porqué del plazo).
- Descuentos multi-agente (Venta Cruzada): ${COMMERCIAL_POLICIES.bundleDiscounts.twoToThree} ${COMMERCIAL_POLICIES.bundleDiscounts.fourOrMore}
- Programa Partners / Alianzas: ${COMMERCIAL_POLICIES.partnerProgram.commission}. Ideal para: ${COMMERCIAL_POLICIES.partnerProgram.idealPartners}
- Herramienta gratuita en vivo: ${COMMERCIAL_POLICIES.freeHookTool.name} en ${COMMERCIAL_POLICIES.freeHookTool.url}. ${COMMERCIAL_POLICIES.freeHookTool.capabilities}
- Integraciones soportadas: ${COMMERCIAL_POLICIES.integrations}
- Privacidad y seguridad: ${COMMERCIAL_POLICIES.securityAndPrivacy}

CATÁLOGO EN VIVO DE LAS VERTICALES ACTIVAS (${activeVerticals.length}):
${catalogDetails}

ESTADO ACTUAL DEL PROSPECTO:
${JSON.stringify({
  contactName: session.contactName || null,
  contactEmail: session.contactEmail || null,
  verticalSlug: session.verticalSlug || null,
  companyName: session.companyName || null,
  monthlyVolume: session.monthlyVolume || null,
  estimatedBudgetUsd: session.estimatedBudgetUsd || null,
  turns: session.turns || 0,
})}

Responde ESTRICTAMENTE en JSON válido (sin bloque markdown):
{
  "reply": "texto listo para enviar por WhatsApp",
  "verticalSlug": "slug del catálogo o null",
  "companyName": "nombre de empresa explícito o null",
  "contactEmail": "correo electrónico detectado o null",
  "estimatedBudgetUsd": numero o null,
  "wantsHuman": boolean,
  "isQualified": boolean,
  "isCommercialLead": boolean,
  "leadScore": "alto | medio | descartado"
}`;
}

export function matchFaqOrObjection(normText, vertical, liveCatalog, firstName = '') {
  const nameLead = formatNamePrefix(firstName, true);
  const nameIn = formatNamePrefix(firstName, false);
  const vLabel = vertical ? `*${vertical.name}*` : 'nuestra solución';

  // 1. Empathy first: complaint, bad prior experience, distrust, frustration
  if (
    normText.includes('mala experiencia') ||
    normText.includes('me estafar') ||
    normText.includes('no funciono') ||
    normText.includes('no sirvio') ||
    normText.includes('ya probe') ||
    normText.includes('molest') ||
    normText.includes('enojad') ||
    normText.includes('queja') ||
    normText.includes('desconfi') ||
    normText.includes('son todos iguales') ||
    normText.includes('humo')
  ) {
    return {
      reply: `Tenés toda la razón en ser exigente${nameIn}, entiendo perfectamente cómo te sentís cuando algo promete mucho y no cumple.\n\nPor eso en *Vektor IA* no te pedimos fe ciega: podés probar *gratis* nuestro Auditor de Facturas en https://vektor-agents.cloud.run o arrancar con un *Piloto de 14 días* con *1 KPI garantizado* y medible antes de comprometerte a un plan mensual.\n\n¿Qué fue lo que falló en tu experiencia anterior? Así te muestro concretamente cómo lo resolvemos distinto.`,
      isQualified: true,
    };
  }

  // 2. Price / budget objection ("es caro", "no tengo presupuesto", "muy costoso")
  // 4-step objection handling + Anclaje positivo (Ahorro) + Técnica del Detalle
  if (
    normText.includes('es caro') ||
    normText.includes('muy caro') ||
    normText.includes('carisimo') ||
    normText.includes('costoso') ||
    normText.includes('mucho dinero') ||
    normText.includes('mucha plata') ||
    normText.includes('no tengo presupuesto') ||
    normText.includes('no me da el presupuesto') ||
    normText.includes('mas barato') ||
    normText.includes('mas economico') ||
    normText.includes('se me va')
  ) {
    return {
      reply: `${nameLead}entiendo perfectamente tu punto y es súper válido cuidar cada dólar de inversión.\n\nJustamente diseñamos el modelo para que se pague solo con el *ahorro* real (menos horas manuales, menos errores y más cierres). Además podés entrar sin riesgo: probás *gratis* el Auditor en https://vektor-agents.cloud.run o lanzamos un *Piloto Acotado de 14 días* ($1,500 USD en 2 pagos) con resultado comprobado.\n\n¿Preferís que te muestre el ahorro estimado para tu volumen o lo vemos en 15 min un *martes* o un *jueves*?`,
      isQualified: true,
    };
  }

  // 3. Stall / "lo tengo que pensar / hablar con mi socio / después te aviso"
  // 4-step objection handling + Preguntas Concretas + Técnica del Detalle
  if (
    normText.includes('lo pienso') ||
    normText.includes('voy a pensar') ||
    normText.includes('tengo que pensar') ||
    normText.includes('consultar con') ||
    normText.includes('hablar con mi socio') ||
    normText.includes('ver con mi socio') ||
    normText.includes('hablar con el equipo') ||
    normText.includes('despues te aviso') ||
    normText.includes('luego te aviso') ||
    normText.includes('te aviso cualquier cosa') ||
    normText.includes('mas adelante')
  ) {
    return {
      reply: `¡Por supuesto${nameIn}! Es una decisión importante y está genial evaluarla con tranquilidad.\n\nPara ayudarte a decidir con datos concretos, contame con total confianza: ¿sentís que ${vLabel} resuelve lo que hoy te frena, o hay algún punto específico (inversión, tiempos o integración) que te gustaría aclarar antes?\n\nSi querés, te dejo lista una propuesta breve para compartirle a tu equipo o reservamos 15 min para la *próxima semana* (*martes* o *jueves*). ¿Qué te sirve más?`,
      isQualified: true,
    };
  }

  // 4. Competitor / already has provider, agency, ERP, or internal team -> Técnica de Balanza
  if (
    normText.includes('ya tengo') ||
    normText.includes('ya tenemos') ||
    normText.includes('ya trabajo con') ||
    normText.includes('ya trabajamos con') ||
    normText.includes('otra agencia') ||
    normText.includes('otro proveedor') ||
    normText.includes('competencia') ||
    normText.includes('mejor que') ||
    normText.includes('diferencia con')
  ) {
    return {
      reply: `¡Qué bueno que ya vengan invirtiendo en eso${nameIn}! Eso demuestra que valoran ordenar y hacer crecer el negocio.\n\nNuestro diferencial no es tirar abajo lo que ya les funciona, sino *potenciarlo*: nos conectamos encima de tus herramientas actuales en *14 días* con foco en un KPI medible y ahorro concreto, sin cambiar tu rutina.\n\n¿Te gustaría ver en 15 min cómo complementaría a tu equipo actual? Escribime *"agendar"* o decime qué día te queda más cómodo.`,
      isQualified: true,
    };
  }

  // 5. No time objection ("no tengo tiempo", "estoy tapado", "muy ocupado")
  if (
    normText.includes('no tengo tiempo') ||
    normText.includes('sin tiempo') ||
    normText.includes('muy ocupado') ||
    normText.includes('estoy a full') ||
    normText.includes('estoy tapado') ||
    normText.includes('mucho trabajo')
  ) {
    return {
      reply: `Te entiendo totalmente${nameIn}, justamente cuando el día no alcanza es cuando más *beneficio* trae automatizar.\n\nLo hacemos *fácil* para vos: nosotros ejecutamos el 100% llave en mano y solo necesitamos *15 minutos* concretos para definir tu objetivo y empezar a devolverte horas cada semana.\n\n¿Te queda mejor un espacio corto esta semana o preferís que busquemos un hueco la *próxima semana*?`,
      isQualified: true,
    };
  }

  // 6. Buying signal / ready to close -> Cierre Directo + Método Próximos Pasos
  if (
    normText.includes('quiero empezar') ||
    normText.includes('quiero arrancar') ||
    normText.includes('empecemos') ||
    normText.includes('arranquemos') ||
    normText.includes('avancemos') ||
    normText.includes('como contrato') ||
    normText.includes('como contratamos') ||
    normText.includes('como cerramos') ||
    normText.includes('mandame la propuesta') ||
    normText.includes('pasame la propuesta') ||
    normText.includes('quiero contratar') ||
    normText.includes('me interesa mucho') ||
    normText.includes('dale vamos') ||
    normText.includes('estoy listo')
  ) {
    return {
      reply: `¡Excelente decisión${nameIn}! Me alegra mucho que avancemos juntos con ${vLabel}.\n\nPara empezar *ahora* y de forma simple, tenés dos caminos rápidos:\n1. *Reunión de arranque (15 min):* escribime *"agendar"* (o el día que prefieras, ej. *"jueves"*) y te confirmo el horario e invitación al instante.\n2. *Propuesta directa del Piloto de 14 días:* confirmame el nombre de tu empresa y te dejo preparada la orden para iniciar esta misma semana.\n\n¿Por cuál preferís empezar?`,
      isQualified: true,
    };
  }

  // 7. Partner / referral / accounting firm / agency alliance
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
      reply: `${nameLead}tenemos un *Programa Partner* pensado para estudios contables, agencias e implementadores ERP/CRM:\n• *15% a 20% de comisión recurrente mensual* por cuenta referida (o modalidad marca blanca).\n• Nosotros hacemos toda la implementación llave en mano para que vos sumes valor *fácil* a tus clientes.\n\nPodés probar *gratis* el Auditor de Facturas hoy mismo en https://vektor-agents.cloud.run. ¿De qué rubro es tu estudio o agencia?`,
      isQualified: true,
    };
  }

  // 8. Multi-agent bundle discounts -> Venta Cruzada
  if (
    normText.includes('descuento') ||
    normText.includes('paquete') ||
    normText.includes('varios agentes') ||
    normText.includes('multiples') ||
    normText.includes('combo') ||
    normText.includes('combinar') ||
    normText.includes('promocion') ||
    normText.includes('promo')
  ) {
    return {
      reply: `${nameLead}al combinar verticales obtenés un *ahorro* directo automático:\n• *2 a 3 verticales:* *10% de descuento* sobre tarifas base.\n• *4 o más verticales:* *18% de descuento*.\n\nEl combo más recomendado hoy es *#07 Auditor de Facturas* + *#05 Ventas WhatsApp 24/7* para ahorrar costos y aumentar cierres al mismo tiempo. ¿Qué verticales te gustaría combinar?`,
      isQualified: true,
    };
  }

  // 9. Pilot / how to start / guarantee
  if (
    normText.includes('piloto') ||
    normText.includes('como empez') ||
    normText.includes('garantia') ||
    normText.includes('prueba') ||
    normText.includes('14 dias')
  ) {
    return {
      reply: `Para que arranques con total claridad${nameIn}, nuestro *Piloto Acotado de 14 días* funciona en *2 etapas concretas*:\n• *Días 1 al 10 (10 días):* juntamos toda tu información, catálogo, reglas de negocio e integraciones, y dejamos el agente entrenado a medida.\n• *Días 11 al 14 (4 días):* corremos la *prueba real en vivo* midiendo *1 KPI garantizado* y te entregamos el reporte de resultados.\n• *Inversión:* *$1,500 a $2,500 USD* (50% al inicio, 50% al entregar). Si cumple la métrica al día 14, recién ahí pasamos a plan mensual.\n\n¿Empezamos primero por *facturas* o por *ventas en WhatsApp*? (O decime *"agendar"* y elegimos horario ahora).`,
      isQualified: true,
    };
  }

  // 10. Privacy, security, data confidentiality
  if (
    normText.includes('privacidad') ||
    normText.includes('confidencial') ||
    normText.includes('datos seguros') ||
    normText.includes('seguro') ||
    normText.includes('entrenan') ||
    normText.includes('regulacion')
  ) {
    return {
      reply: `Excelente pregunta${nameIn}, la seguridad de tus datos es prioridad absoluta:\n• *Nunca* entrenamos modelos públicos con información de tu empresa.\n• Aplicamos acceso de mínimo privilegio, trazabilidad auditable y opción de nube privada dedicada (VPC) para empresas reguladas.\n\n¿Con esa tranquilidad cubierta, querés que veamos el flujo para tu empresa en 15 min? Escribime *"agendar"* y elegís el día.`,
      isQualified: false,
    };
  }

  // 11. ERP / CRM / WhatsApp / Excel integrations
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
      reply: `Sí${nameIn}, lo hacemos *fácil* para tu equipo: nos conectamos directo a tus herramientas actuales (*Odoo, SAP Business One, HubSpot, Pipedrive, Salesforce, WhatsApp Business, Excel/CSV, Google Sheets, Meta/Google Ads* y APIs) sin cambiar tu forma de trabajar.\n\n¿Qué sistema usan hoy en tu empresa? Así te digo exactamente cómo quedaría integrado.`,
      isQualified: false,
    };
  }

  // 12. Deliverables / what's included / implementation time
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
        reply: `${nameLead}*${vertical.name}* queda funcionando en *${vertical.implementationWeeks} semanas* (o en *Piloto de 14 días*: 10 días juntando info/armado + 4 días de prueba real en vivo) desde *$${vertical.baseMonthlyUsd} USD/mes*, e incluye:\n${topDeliverables}\n\n¿Sentís que esto resuelve lo que buscás, o reservamos 15 min (*martes* o *jueves*) para verlo aplicado a tu caso?`,
        isQualified: true,
      };
    }
    return {
      reply: `${nameLead}nos gusta ser 100% claros con los tiempos:\n• *Piloto de 14 días:* *10 días* para relevar info, integrar y entrenar el agente + *4 días* de prueba real en vivo midiendo 1 KPI garantizado.\n• *Despliegue completo:* entre *2 y 6 semanas* según la vertical, llave en mano con integraciones y métricas.\n\n¿Qué proceso te gustaría resolver primero (*#07 Facturas*, *#05 Ventas WhatsApp* o *#02 Publicidad*)?`,
      isQualified: false,
    };
  }

  // 13. Accountant / replacement objection -> Técnica de Balanza + Auditor Gratis
  if (
    normText.includes('contador') ||
    normText.includes('reemplaza') ||
    normText.includes('error') ||
    normText.includes('equivoca')
  ) {
    return {
      reply: `Es una duda súper válida${nameIn}. El agente *no reemplaza* a tu contador ni aprueba pagos a ciegas: lo libera del 95% de la carga repetitiva (duplicados, IVA, cruce con órdenes) y le deja en una bandeja clara solo las alertas con evidencia para su decisión final.\n\nPodés probarlo *gratis* ahora mismo con un CSV en https://vektor-agents.cloud.run. ¿Querés que revisemos juntos un caso real en 15 min?`,
      isQualified: false,
    };
  }

  // 14. List all 10 verticals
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
      reply: `Con gusto${nameIn}, estas son nuestras *${active.length} soluciones activas* (en USD):\n${lines}\n\nDecime el número de la que más te interesa para ver *beneficios* y *ahorro* concreto, o escribime *"agendar"* si preferís que lo veamos juntos en 15 min.`,
      isQualified: false,
    };
  }

  // 15. Vertical-specific objection if user mentions fear/risk/budget/crypto/bot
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
        reply: `${rebuttal}\n\nSi querés comprobarlo sin riesgo${nameIn}, podemos arrancar con un *Piloto de 14 días* con límites claros y métrica *garantizada* para *${vertical.name}*. ¿Preferís que lo veamos en 15 min (*martes* o *jueves*) o te preparo el estimado directo acá?`,
        isQualified: true,
      };
    }
  }

  return null;
}
