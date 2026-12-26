export interface DemoPreset {
  agentId: string;
  promptLabel: string;
  defaultInput: string;
  protocolTag: string;
  steps: (input: string) => {
    trace: { step: string; detail: string; status: 'ok' | 'alert' }[];
    verdict: string;
    estimatedImpactUsd: number;
    confidencePct: number;
    latencyMs: number;
  };
}

export const DEMO_PRESETS: Record<string, DemoPreset> = {
  'pagos-cripto-autonomos': {
    agentId: 'pagos-cripto-autonomos',
    promptLabel: 'Solicitud API y presupuesto máximo por llamada (USDC)',
    defaultInput:
      'Agente de scoring crediticio consulta /v1/market-risk-feed (45,000 llamadas/mes) con tope de $0.015 USDC vía protocolo x402',
    protocolTag: 'x402 / MPP · USDC',
    steps: (input) => ({
      trace: [
        {
          step: '1. Handshake HTTP 402 Payment Required',
          detail: 'Endpoint responde con tarifa verificada ($0.012 USDC) y dirección de liquidación MPP.',
          status: 'ok',
        },
        {
          step: '2. Validación de política de tesorería',
          detail: `Presupuesto analizado para "${input.slice(0, 72)}..." dentro del umbral diario autorizado.`,
          status: 'ok',
        },
        {
          step: '3. Firma y liquidación en stablecoin',
          detail: 'Pago atómico confirmado en 380 ms sin intermediarios ni contracargos bancarios.',
          status: 'ok',
        },
        {
          step: '4. Entrega de payload y registro contable',
          detail: 'Datos servidos con comprobante criptográfico listo para conciliación automática.',
          status: 'ok',
        },
      ],
      verdict:
        'Monetización autónoma habilitada: 45,000 micro-liquidaciones mensuales generan $540 USD netos con 98.4% menos fricción administrativa frente a facturación tradicional.',
      estimatedImpactUsd: 3850,
      confidencePct: 97.4,
      latencyMs: 412,
    }),
  },
  'gestion-publicidad-digital': {
    agentId: 'gestion-publicidad-digital',
    promptLabel: 'Presupuesto mensual de pauta y objetivo comercial',
    defaultInput:
      'Campaña LATAM B2B con $28,000 USD/mes en Meta y Search; CPA actual $64 USD, meta bajar debajo de $45 USD',
    protocolTag: 'Performance Optimizer',
    steps: (input) => ({
      trace: [
        {
          step: '1. Auditoría multicanal de fatiga creativa',
          detail: `Evaluación del mix "${input.slice(0, 68)}...": 3 conjuntos superan frecuencia 4.8x con caída de CTR.`,
          status: 'alert',
        },
        {
          step: '2. Reasignación autónoma de presupuesto',
          detail: 'Se redistribuye 34% del gasto hacia audiencias de alta intención y horarios de mayor conversión.',
          status: 'ok',
        },
        {
          step: '3. Generación de 6 nuevas variantes creativas',
          detail: 'Copy enfocado en ROI verificable y prueba A/B automática con límite de riesgo del 10%.',
          status: 'ok',
        },
        {
          step: '4. Proyección de desempeño verificada',
          detail: 'CPA proyectado desciende de $64 a $41.80 USD (+34.6% más oportunidades calificadas).',
          status: 'ok',
        },
      ],
      verdict:
        'Optimización lista para activar: ahorro estimado de $6,420 USD/mes en pauta desperdiciada y mejora de ROAS en +1.6x bajo esquema ligado a desempeño.',
      estimatedImpactUsd: 6420,
      confidencePct: 94.2,
      latencyMs: 685,
    }),
  },
  'compras-cadena-suministro': {
    agentId: 'compras-cadena-suministro',
    promptLabel: 'Evento de escasez o licitación de proveedores',
    defaultInput:
      'Quiebre de stock en empaques industriales (120,000 unidades); proveedor principal subió precio 14% y demora 21 días',
    protocolTag: 'Multi-Agent Sourcing',
    steps: (input) => ({
      trace: [
        {
          step: '1. Detección de impacto en margen',
          detail: `Escenario "${input.slice(0, 66)}..." reduce margen bruto en 3.1 puntos si no se sustituye en 72 h.`,
          status: 'alert',
        },
        {
          step: '2. Búsqueda y cotización con 14 proveedores calificados',
          detail: 'Se normalizan precios CIF, certificaciones ISO, historial de puntualidad y condiciones de pago.',
          status: 'ok',
        },
        {
          step: '3. Selección óptima y ajuste de plan de producción',
          detail: 'Proveedor alterno regional entrega en 9 días con ahorro del 11.4% frente a la tarifa actual.',
          status: 'ok',
        },
        {
          step: '4. Comunicación proactiva a clientes clave',
          detail: 'Borradores de reprogramación listos para aprobación humana sin incumplir SLAs.',
          status: 'ok',
        },
      ],
      verdict:
        'Ahorro directo verificado de $14,800 USD en la orden actual y preservación del 100% de entregas comprometidas. Comisión sugerida: 15% sobre ahorro auditado.',
      estimatedImpactUsd: 14800,
      confidencePct: 95.8,
      latencyMs: 840,
    }),
  },
  'ecommerce-compras-autonomas': {
    agentId: 'ecommerce-compras-autonomas',
    promptLabel: 'Solicitud de compra autónoma o catálogo objetivo',
    defaultInput:
      'Reservar 8 vuelos ejecutivos Montevideo-Madrid y hoteles céntricos con política de cancelación flexible < $1,650 USD c/u',
    protocolTag: 'Agentic Commerce',
    steps: (input) => ({
      trace: [
        {
          step: '1. Parseo de restricciones y políticas corporativas',
          detail: `Analizando "${input.slice(0, 70)}...": tope presupuestario, horarios directos y reembolso.`,
          status: 'ok',
        },
        {
          step: '2. Comparación en 42 inventarios en tiempo real',
          detail: 'Evaluación simultánea de tarifas aéreas, equipaje incluido y reseñas verificadas de hoteles.',
          status: 'ok',
        },
        {
          step: '3. Selección de paquete ganador y reserva pre-autorizada',
          detail: 'Tarifa consolidada en $1,420 USD promedio (-13.9% bajo tope) con política flexible.',
          status: 'ok',
        },
        {
          step: '4. Registro de comisión de afiliado',
          detail: 'Confirmación lista con trazabilidad de comisión del 6.5% sobre reservas confirmadas.',
          status: 'ok',
        },
      ],
      verdict:
        'Compra autónoma optimizada: ahorro de $1,840 USD para el cliente final y $738 USD en comisión de afiliado atribuida en una sola operación.',
      estimatedImpactUsd: 2578,
      confidencePct: 96.1,
      latencyMs: 530,
    }),
  },
  'ventas-atencion-cliente': {
    agentId: 'ventas-atencion-cliente',
    promptLabel: 'Flujo entrante de leads o tickets de soporte',
    defaultInput:
      'Ingreso de 380 solicitudes B2B mensuales vía WhatsApp y web solicitando cotizaciones personalizadas y soporte postventa',
    protocolTag: 'Autonomous SDR & Support',
    steps: (input) => ({
      trace: [
        {
          step: '1. Clasificación de intención y enriquecimiento CRM',
          detail: `Procesando "${input.slice(0, 68)}...": separa 142 leads comerciales y 238 consultas de soporte.`,
          status: 'ok',
        },
        {
          step: '2. Calificación BANT y cotización dinámica',
          detail: '58 prospectos cumplen presupuesto y autoridad; se envía propuesta personalizada en < 90 segundos.',
          status: 'ok',
        },
        {
          step: '3. Resolución autónoma de soporte nivel 1 y 2',
          detail: '211 de 238 consultas resueltas sin intervención humana (88.6% FCR).',
          status: 'ok',
        },
        {
          step: '4. Facturación transparente por resultado',
          detail: 'Reporte de 58 leads SQL calificados + 211 tickets resueltos verificados.',
          status: 'ok',
        },
      ],
      verdict:
        'Impacto mensual estimado: $11,900 USD en ahorro operativo y aceleración de pipeline, pagando únicamente por leads calificados y consultas resueltas.',
      estimatedImpactUsd: 11900,
      confidencePct: 96.7,
      latencyMs: 495,
    }),
  },
  'infraestructura-multi-agente': {
    agentId: 'infraestructura-multi-agente',
    promptLabel: 'Topología de agentes heterogéneos a coordinar',
    defaultInput:
      'Coordinar 18 agentes (ERP, CRM, logística y finanzas) de 3 proveedores distintos ejecutando cierre de pedidos B2B',
    protocolTag: 'Multi-Agent Mesh',
    steps: (input) => ({
      trace: [
        {
          step: '1. Registro de contratos de capacidad y restricciones',
          detail: `Sincronizando "${input.slice(0, 68)}..." bajo esquema compartido de estado y prioridades.`,
          status: 'ok',
        },
        {
          step: '2. Resolución de conflicto entre agentes',
          detail: 'Agente de crédito bloquea despacho por límite vencido; agente comercial negocia pago parcial automático.',
          status: 'alert',
        },
        {
          step: '3. Ejecución coordinada con trazabilidad distribuida',
          detail: '18/18 agentes alineados sin duplicación de tareas ni condiciones de carrera.',
          status: 'ok',
        },
        {
          step: '4. Consolidación de costos y SLA por tarea',
          detail: 'Latencia p95 estabilizada en 1.4s con reducción del 41% en tokens redundantes.',
          status: 'ok',
        },
      ],
      verdict:
        'Orquestación estabilizada: reducción de fallos silenciosos en 82% y ahorro mensual de $7,300 USD en retrabajo técnico y consumo duplicado.',
      estimatedImpactUsd: 7300,
      confidencePct: 95.3,
      latencyMs: 610,
    }),
  },
  'automatizacion-contable-financiera': {
    agentId: 'automatizacion-contable-financiera',
    promptLabel: 'Lote de facturas o conciliación a auditar',
    defaultInput:
      'Lote mensual de 1,450 facturas de proveedores y extractos bancarios multi-moneda (USD / UYU / EUR)',
    protocolTag: 'Finance Audit Agent',
    steps: (input) => ({
      trace: [
        {
          step: '1. Ingesta OCR y cruce 3-way match',
          detail: `Auditando "${input.slice(0, 70)}..." contra órdenes de compra y recepciones en ERP.`,
          status: 'ok',
        },
        {
          step: '2. Alerta crítica de factura duplicada',
          detail: 'Detectadas 4 facturas duplicadas (#F-8841, #F-9012) y 7 desvíos de retención por $9,240 USD.',
          status: 'alert',
        },
        {
          step: '3. Conciliación bancaria automática',
          detail: '1,439 documentos conciliados automáticamente; 11 excepciones enviadas a revisión humana.',
          status: 'ok',
        },
        {
          step: '4. Preparación de reporte contable',
          detail: 'Borrador de cierre mensual y estado de resultados generado en 4 minutos.',
          status: 'ok',
        },
      ],
      verdict:
        'Se evitó un pago indebido inmediato de $9,240 USD en duplicados y se recortó el tiempo de cierre mensual de 7 días a 6 horas.',
      estimatedImpactUsd: 9240,
      confidencePct: 98.9,
      latencyMs: 560,
    }),
  },
  'operaciones-bancarias-fraude': {
    agentId: 'operaciones-bancarias-fraude',
    promptLabel: 'Alerta transaccional o caso AML a investigar',
    defaultInput:
      'Transferencia estructurada de $48,900 USD dividida en 6 envíos en 40 minutos hacia 3 cuentas recién creadas',
    protocolTag: 'AML / Fraud Investigator',
    steps: (input) => ({
      trace: [
        {
          step: '1. Correlación de grafo transaccional',
          detail: `Evaluando "${input.slice(0, 68)}...": patrón compatible con smurfing y cuentas mula.`,
          status: 'alert',
        },
        {
          step: '2. Recopilación automática de evidencia KYC y dispositivos',
          detail: 'Misma huella de dispositivo e IP compartida entre remitente y 2 beneficiarios.',
          status: 'alert',
        },
        {
          step: '3. Scoring de riesgo y contención preventiva',
          detail: 'Riesgo 94/100 — retención temporal recomendada y escalamiento inmediato a oficial AML.',
          status: 'ok',
        },
        {
          step: '4. Redacción de expediente regulatorio',
          detail: 'Informe completo de evidencia generado en 3.2 segundos (ahorro de 4.5 h de analista).',
          status: 'ok',
        },
      ],
      verdict:
        'Fraude contenido por $48,900 USD con expediente auditable listo para cumplimiento y reducción del 68% en costo por investigación.',
      estimatedImpactUsd: 48900,
      confidencePct: 98.1,
      latencyMs: 720,
    }),
  },
  'seguridad-agentes-ia': {
    agentId: 'seguridad-agentes-ia',
    promptLabel: 'Política de acceso de agentes IA a auditar',
    defaultInput:
      'Agente de soporte interno intenta consultar tabla completa de nómina y exportar 12,000 registros de clientes',
    protocolTag: 'Agent IAM & Audit',
    steps: (input) => ({
      trace: [
        {
          step: '1. Inspección de identidad y alcance del agente',
          detail: `Interceptando acción en "${input.slice(0, 68)}...": rol asignado solo permite lectura de tickets.`,
          status: 'alert',
        },
        {
          step: '2. Evaluación de mínimo privilegio y ventana temporal',
          detail: 'Acceso a nómina y exportación masiva denegados automáticamente por política zero-trust.',
          status: 'alert',
        },
        {
          step: '3. Revocación de token efímero y cuarentena',
          detail: 'Sesión del agente suspendida en 19 ms; alerta enviada al equipo de seguridad.',
          status: 'ok',
        },
        {
          step: '4. Registro forense inmutable',
          detail: 'Quedó documentado quién invocó al agente, qué dato pidió y la evidencia del bloqueo.',
          status: 'ok',
        },
      ],
      verdict:
        'Exfiltración de datos bloqueada en tiempo real: mitigación de riesgo regulatorio y brecha estimada en $32,000 USD con auditoría completa.',
      estimatedImpactUsd: 32000,
      confidencePct: 99.2,
      latencyMs: 195,
    }),
  },
  'pruebas-seguridad-software': {
    agentId: 'pruebas-seguridad-software',
    promptLabel: 'Release o microservicio a someter a pruebas de resiliencia',
    defaultInput:
      'Release v2.14 del portal de pagos y API de webhooks (42 endpoints nuevos antes del despliegue a producción)',
    protocolTag: 'Continuous AppSec Agents',
    steps: (input) => ({
      trace: [
        {
          step: '1. Generación de 420 escenarios de ataque automatizados',
          detail: `Evaluando "${input.slice(0, 68)}..." contra IDOR, inyección, SSRF y bypass de autorización.`,
          status: 'ok',
        },
        {
          step: '2. Hallazgo de vulnerabilidad crítica pre-release',
          detail: 'Endpoint /api/webhooks permite reenvío sin validación de firma HMAC bajo carga concurrente.',
          status: 'alert',
        },
        {
          step: '3. Verificación de parche automático',
          detail: 'Se propone validación estricta de firma y ventana anti-replay; 420/420 pruebas pasan tras fix.',
          status: 'ok',
        },
        {
          step: '4. Activación de vigilancia post-despliegue',
          detail: 'Agente centinela queda probando resiliencia continua tras cada nueva actualización.',
          status: 'ok',
        },
      ],
      verdict:
        'Vulnerabilidad crítica resuelta antes de llegar a producción: riesgo de incidente evitado (~$24,500 USD) y cero retraso en el calendario de release.',
      estimatedImpactUsd: 24500,
      confidencePct: 97.9,
      latencyMs: 790,
    }),
  },
};
