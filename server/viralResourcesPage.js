/**
 * Vektor IA (Vortex IA) — Viral Lead-Magnet Hub (/recursos)
 * Self-replicating growth loop:
 *   Instagram/FB/TikTok comment CTA -> /recursos -> Free instant downloads
 *   + 1-tap WhatsApp viral share to colleagues + IG follow + optional CRM lead capture.
 */

const BASE_URL = 'https://vektor-agents.cloud.run';
const WA_NUMBER = '59897973221';
const IG_URL = 'https://www.instagram.com/vortexiauy4/';
const FB_URL = 'https://www.facebook.com/1167221399818795';

const SHARE_MSG = encodeURIComponent(
  'Te paso esto que está buenísimo: regalan 25 prompts de IA para cerrar ventas por WhatsApp, guiones de seguimiento 48h y un auditor gratis de facturas e IVA 👉 https://vektor-agents.cloud.run/recursos'
);
const WA_SHARE_URL = `https://wa.me/?text=${SHARE_MSG}`;
const WA_AGENT_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Hola, vengo desde /recursos y quiero probar el Agente IA en vivo')}`;

export function renderRecursosHubHtml() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Recursos IA Gratis para Empresas — Vektor IA (Vortex IA)</title>
  <meta name="description" content="Descargá gratis 25 Prompts de IA para ventas B2B, Guiones de WhatsApp 24/7 + seguimiento 48h y la Plantilla del Auditor de Facturas e IVA en <1 segundo." />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="🎁 Kit Gratis de IA para Empresas — Vektor IA (Vortex IA)" />
  <meta property="og:description" content="25 Prompts B2B + Guiones de cierre por WhatsApp 24/7 + Auditor de Facturas e IVA gratis. Descarga inmediata sin registro obligatorio." />
  <meta property="og:url" content="${BASE_URL}/recursos" />
  <meta property="og:image" content="${BASE_URL}/marketing/post_01_portada_10_agentes.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <style>
    :root {
      --bg: #070b14;
      --card: #0f172a;
      --border: rgba(148, 163, 184, 0.22);
      --text: #f8fafc;
      --muted: #94a3b8;
      --emerald: #10b981;
      --sky: #38bdf8;
      --amber: #fbbf24;
      --violet: #a78bfa;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background:
        radial-gradient(circle at 15% 10%, rgba(16,185,129,0.16), transparent 40%),
        radial-gradient(circle at 85% 20%, rgba(56,189,248,0.14), transparent 42%),
        var(--bg);
      color: var(--text);
      line-height: 1.55;
      min-height: 100vh;
    }
    .wrap { max-width: 980px; margin: 0 auto; padding: 28px 20px 64px; }
    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding-bottom: 22px; border-bottom: 1px solid var(--border); flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #fff; font-weight: 800; font-size: 18px; }
    .brand-badge {
      width: 34px; height: 34px; border-radius: 10px;
      background: linear-gradient(135deg, var(--emerald), var(--sky));
      color: #06101a; display: grid; place-items: center; font-weight: 900;
    }
    .top-links { display: flex; gap: 10px; flex-wrap: wrap; }
    .pill-link {
      text-decoration: none; color: #e2e8f0; font-size: 13px; font-weight: 700;
      padding: 8px 14px; border-radius: 999px; border: 1px solid var(--border);
      background: rgba(15,23,42,0.75); transition: transform .15s, border-color .15s;
    }
    .pill-link:hover { transform: translateY(-1px); border-color: var(--emerald); }
    .hero { text-align: center; padding: 40px 8px 30px; }
    .eyebrow {
      display: inline-block; padding: 6px 14px; border-radius: 999px;
      background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.45);
      color: #6ee7b7; font-size: 12px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
      margin-bottom: 16px;
    }
    h1 { font-size: clamp(28px, 5vw, 44px); font-weight: 900; letter-spacing: -0.03em; line-height: 1.12; margin-bottom: 14px; }
    h1 span { background: linear-gradient(90deg, var(--emerald), var(--sky)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .sub { color: var(--muted); font-size: 17px; max-width: 680px; margin: 0 auto 24px; }
    .viral-strip {
      display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-bottom: 36px;
    }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 13px 22px; border-radius: 12px; font-weight: 800; font-size: 15px;
      text-decoration: none; cursor: pointer; border: none; transition: transform .15s, opacity .15s;
    }
    .btn:hover { transform: translateY(-2px); opacity: .96; }
    .btn-primary { background: linear-gradient(90deg, var(--emerald), var(--sky)); color: #05111a; }
    .btn-wa { background: #25d366; color: #052010; }
    .btn-ig { background: linear-gradient(90deg, #f59e0b, #ec4899, #8b5cf6); color: #fff; }
    .btn-ghost { background: rgba(30,41,59,0.85); color: #f8fafc; border: 1px solid var(--border); }

    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 36px; }
    .card {
      background: rgba(15, 23, 42, 0.88); border: 1px solid var(--border);
      border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 14px;
    }
    .card-tag { font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; align-self: flex-start; }
    .tag-sky { background: rgba(56,189,248,0.16); color: #7dd3fc; }
    .tag-emerald { background: rgba(16,185,129,0.16); color: #6ee7b7; }
    .tag-amber { background: rgba(251,191,36,0.16); color: #fcd34d; }
    .card h2 { font-size: 20px; font-weight: 800; line-height: 1.25; }
    .card p { color: var(--muted); font-size: 14px; flex: 1; }
    .card ul { list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; color: #cbd5e1; }
    .card ul li::before { content: "✓ "; color: var(--emerald); font-weight: 900; }

    .share-box {
      background: linear-gradient(135deg, rgba(16,185,129,0.14), rgba(56,189,248,0.12));
      border: 1.5px solid rgba(16,185,129,0.42);
      border-radius: 20px; padding: 28px; text-align: center; margin-bottom: 32px;
    }
    .share-box h3 { font-size: 22px; font-weight: 900; margin-bottom: 8px; }
    .share-box p { color: #cbd5e1; font-size: 15px; max-width: 640px; margin: 0 auto 18px; }

    .lead-box {
      background: rgba(15,23,42,0.9); border: 1px solid var(--border);
      border-radius: 18px; padding: 26px; margin-bottom: 32px;
    }
    .lead-box h3 { font-size: 19px; font-weight: 800; margin-bottom: 6px; }
    .lead-box p { color: var(--muted); font-size: 14px; margin-bottom: 16px; }
    .lead-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; }
    .lead-form input {
      background: #070b14; border: 1px solid var(--border); color: #fff;
      padding: 12px 14px; border-radius: 10px; font-size: 14px;
    }
    .lead-msg { margin-top: 10px; font-size: 14px; font-weight: 700; color: #6ee7b7; min-height: 20px; }

    footer { text-align: center; color: var(--muted); font-size: 13px; border-top: 1px solid var(--border); padding-top: 22px; }
    footer a { color: var(--sky); text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="topbar">
      <a class="brand" href="${BASE_URL}/">
        <span class="brand-badge">V</span>
        <span>Vektor IA <small style="color:#94a3b8;font-weight:600">por Vortex IA</small></span>
      </a>
      <div class="top-links">
        <a class="pill-link" href="${BASE_URL}/">Ver 10 Agentes IA</a>
        <a class="pill-link" href="${IG_URL}" target="_blank" rel="noopener">Instagram @vortexiauy4</a>
        <a class="pill-link" href="${FB_URL}" target="_blank" rel="noopener">Facebook Vortex AI</a>
      </div>
    </nav>

    <section class="hero">
      <div class="eyebrow">🎁 100 % Gratis · Descarga inmediata</div>
      <h1>Kit Viral de <span>Inteligencia Artificial</span> para Empresas</h1>
      <p class="sub">
        Prompts probados para vender por WhatsApp 24/7, guiones de seguimiento 48 h y herramientas reales para auditar facturas e IVA en menos de 1 segundo.
      </p>
      <div class="viral-strip">
        <a class="btn btn-ig" href="${IG_URL}" target="_blank" rel="noopener">Seguir a @vortexiauy4 (subimos kits nuevos cada semana)</a>
        <a class="btn btn-wa" href="${WA_AGENT_URL}" target="_blank" rel="noopener">Probar Agente IA en vivo por WhatsApp</a>
      </div>
    </section>

    <section class="grid">
      <article class="card">
        <span class="card-tag tag-sky">Recurso #01 · Palabra clave: PROMPTS</span>
        <h2>Pack de 25 Prompts IA para Ventas B2B y Operaciones</h2>
        <p>Prompts listos para copiar y pegar en español rioplatense/LATAM para responder objeciones de precio, redactar cotizaciones, analizar costos y atender clientes.</p>
        <ul>
          <li>Objeción "está caro" en 3 líneas por WhatsApp</li>
          <li>Seguimiento automático 48 h sin ser pesado</li>
          <li>Prompts por rubro: Contables, Inmobiliarias, Clínicas, E-commerce</li>
        </ul>
        <a class="btn btn-primary" href="/recursos/descargar/prompts" target="_blank">Abrir / Descargar Pack 25 Prompts →</a>
      </article>

      <article class="card">
        <span class="card-tag tag-emerald">Recurso #02 · Palabra clave: GUIA</span>
        <h2>Guía + Guiones de Cierre por WhatsApp 24/7</h2>
        <p>El sistema exacto en 4 pasos para convertir consultas nocturnas (22:00–08:00) en cotizaciones enviadas al correo y reuniones agendadas en tu calendario.</p>
        <ul>
          <li>Guion de bienvenida + calificación de presupuesto</li>
          <li>Plantilla de cotización exprés que duplica respuestas</li>
          <li>Cómo implementar el Piloto Acotado 14 días (10 + 4)</li>
        </ul>
        <a class="btn btn-primary" href="/recursos/descargar/guiones-whatsapp" target="_blank">Abrir / Descargar Guía WhatsApp →</a>
      </article>

      <article class="card">
        <span class="card-tag tag-amber">Recurso #03 · Palabra clave: AUDITOR</span>
        <h2>Plantilla Excel/CSV + Auditor Gratis de Facturas e IVA</h2>
        <p>Bajá nuestra planilla modelo con facturas de prueba (incluye duplicados, error de IVA 22% y desvíos de orden de compra) y probá el escáner gratis en 1 segundo.</p>
        <ul>
          <li>Formato CSV listo para Uruguay (IVA 22%/10%) y LATAM</li>
          <li>Detecta duplicados y desvíos en &lt; 1 segundo</li>
          <li>Acceso directo al Auditor interactivo sin registro</li>
        </ul>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary" style="flex:1" href="/recursos/descargar/auditor-iva" download="plantilla_auditor_facturas_vektor_ia.csv">Descargar CSV</a>
          <a class="btn btn-ghost" style="flex:1" href="${BASE_URL}/#auditor">Abrir Auditor IA</a>
        </div>
      </article>
    </section>

    <section class="share-box">
      <h3>🔁 ¿Te sirvió este kit? Compartilo con 1 socio o colega</h3>
      <p>
        Si conocés a alguien que todavía revisa facturas a mano o contesta WhatsApps de clientes a las 11 de la noche, mandale este kit gratis en 1 toque.
      </p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
        <a class="btn btn-wa" href="${WA_SHARE_URL}" target="_blank" rel="noopener">📲 Compartir gratis por WhatsApp</a>
        <button class="btn btn-ghost" id="copyBtn" type="button">📋 Copiar enlace de /recursos</button>
      </div>
    </section>

    <section class="lead-box">
      <h3>📬 Recibí el próximo Pack de Prompts y Demos nuevas cada semana</h3>
      <p>Opcional: dejá tu correo o WhatsApp y te avisamos cada vez que liberemos una herramienta gratuita nueva de Vortex IA (cero spam).</p>
      <form class="lead-form" id="leadForm">
        <input type="text" name="name" placeholder="Tu nombre o empresa" required />
        <input type="email" name="email" placeholder="tu@empresa.com" required />
        <input type="tel" name="phone" placeholder="WhatsApp (opcional)" />
        <button class="btn btn-primary" type="submit">Suscribirme gratis</button>
      </form>
      <div class="lead-msg" id="leadMsg"></div>
    </section>

    <footer>
      <strong>Vektor IA</strong> (desarrollado por <strong>Vortex IA</strong>) ·
      WhatsApp IA 24/7: <a href="${WA_AGENT_URL}">+598 97 973 221</a> ·
      Correo: <a href="mailto:vortexiauy@gmail.com">vortexiauy@gmail.com</a> ·
      <a href="${BASE_URL}/privacidad">Privacidad</a>
    </footer>
  </div>

  <script>
    document.getElementById('copyBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('${BASE_URL}/recursos');
        document.getElementById('copyBtn').textContent = '✅ ¡Enlace copiado!';
      } catch {
        prompt('Copiá este enlace:', '${BASE_URL}/recursos');
      }
    });
    document.getElementById('leadForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const msg = document.getElementById('leadMsg');
      msg.textContent = 'Guardando...';
      try {
        const r = await fetch('/api/recursos/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: fd.get('name'),
            email: fd.get('email'),
            phone: fd.get('phone')
          })
        });
        if (!r.ok) throw new Error('Error');
        msg.textContent = '✅ ¡Listo! Ya quedaste suscripto a los nuevos recursos gratuitos de Vortex IA.';
        e.target.reset();
      } catch {
        msg.textContent = 'No pudimos guardar en este momento. Escribinos directo al +598 97 973 221.';
      }
    });
  </script>
</body>
</html>`;
}

export function renderPromptsPackHtml() {
  const prompts = [
    ['01 · Objeción "está caro" por WhatsApp', 'Actuá como asesor comercial B2B consultivo en Uruguay/LATAM. Un prospecto dijo "me parece caro". Redactá una respuesta de máximo 3 líneas para WhatsApp que: 1) valide su preocupación sin bajar el precio, 2) compare la inversión contra el costo mensual de perder ventas fuera de horario, 3) cierre ofreciendo 2 horarios concretos para una demo de 15 minutos.'],
    ['02 · Seguimiento automático a las 48 horas', 'Redactá un mensaje cordial de seguimiento por WhatsApp para un cliente que recibió presupuesto hace 48 horas y no respondió. Prohibido usar "¿pudiste verlo?". Usá un tono humano, breve y dale dos opciones claras: avanzar esta semana con un piloto acotado o dejarlo para el mes próximo sin compromiso.'],
    ['03 · Calificador rápido de leads en 3 preguntas', 'Creá una secuencia conversacional de 3 preguntas cortas por WhatsApp para filtrar curiosos de compradores reales en mi empresa de [RUBRO], identificando necesidad urgente, volumen mensual y persona que toma la decisión.'],
    ['04 · Resumen ejecutivo de facturas de proveedores', 'Analizá esta lista de facturas de proveedores (CSV pegado abajo). Detectá: 1) posibles duplicados por proveedor+monto+fecha, 2) errores en cálculo de IVA 22% o 10%, 3) variaciones de precio mayores al 12% frente al mes anterior. Devolvé una tabla priorizada por riesgo financiero.'],
    ['05 · Recuperación de carritos / consultas frías', 'Escribí un mensaje de reactivación para clientes que preguntaron hace 15 días y no compraron. Aportá un dato útil o caso breve de resultados reales y preguntá si el proyecto sigue activo este trimestre.'],
    ['06 · Guion de respuesta nocturna 24/7 (Inmobiliarias)', 'Sos el agente de WhatsApp de una inmobiliaria. Respondé a una consulta de las 22:30 sobre un apartamento en [ZONA]: confirmá disponibilidad, informá precio y gastos comunes, preguntá si busca vivienda o inversión y proponé 2 horarios de visita para mañana.'],
    ['07 · Triaje y agenda de turnos (Clínicas y Consultorios)', 'Respondé una consulta por WhatsApp de un paciente nuevo preguntando precio y turnos para [ESPECIALIDAD]. Respondé con calidez, informá arancel/mutualistas aceptadas y ofrecé los próximos 3 horarios disponibles para confirmar con nombre y cédula.'],
    ['08 · Comparador de cotizaciones de proveedores', 'Compará estas 3 cotizaciones de proveedores [PEGAR DATOS] evaluando precio unitario, plazo de entrega, condición de pago y costo total puesto en depósito. Recomendá la mejor opción y redactá un correo de contraoferta profesional para mejorar un 7% el precio.'],
    ['09 · Correo en frío B2B que sí responden (máx. 80 palabras)', 'Redactá un correo comercial B2B dirigido a un gerente/socio de [RUBRO] en Uruguay. Reglas: asunto de 4 palabras sin humo, mencionar 1 dolor medible en la primera línea, ofrecer un recurso o auditoría gratis de 1 minuto y cerrar con pregunta simple de sí/no.'],
    ['10 · Diagnóstico de anuncios en Meta Ads / Google Ads', 'Revisá estas métricas de campaña [PEGAR CTR, CPC, CPL, CONVERSIONES]. Identificá qué conjuntos están quemando presupuesto, qué 3 ángulos de gancho visual probar esta semana y cómo reasignar el 30% del presupuesto al mejor retorno.'],
    ['11 · Atención a consultas de financiación y permutas (Automotrices)', 'Redactá una respuesta clara por WhatsApp para alguien que pregunta si tomamos su usado en permuta por un [MODELO]. Pedí año, kilometraje y fotos del vehículo para tasar en el día y ofrecer financiación estimada.'],
    ['12 · Propuesta comercial en 1 página (Piloto 14 días)', 'Estructurá una propuesta comercial ejecutiva de 1 página para un Piloto Acotado de 14 días (10 días de relevamiento y armado + 4 días de prueba real en vivo) con 1 KPI medible, inversión transparente y cero permanencia obligatoria.'],
    ['13 · Filtro de consultas para Estudios Jurídicos / Escribanías', 'Diseñá un flujo de bienvenida por WhatsApp para un estudio jurídico que recopile tipo de consulta, urgencia y documentación básica antes de agendar una consulta profesional arancelada.'],
    ['14 · Respuesta profesional ante reclamos o demoras', 'Un cliente escribió molesto por una demora en la entrega. Redactá una respuesta empática que asuma responsabilidad, dé fecha y hora exacta de solución y convierta el incidente en confianza a largo plazo.'],
    ['15 · Generador de 10 ganchos virales para Reels B2B', 'Creá 10 titulares de menos de 9 palabras para abrir Reels de Instagram dirigidos a dueños de PyMEs en Uruguay y LATAM sobre [TEMA]. Cada gancho debe generar curiosidad o tocar un dolor económico concreto en los primeros 2 segundos.'],
    ['16 · Checklist de detección de fraude en transferencias', 'Creá un protocolo de 6 pasos de verificación rápida para el equipo administrativo antes de pagar facturas nuevas o cambios de cuenta bancaria de proveedores, previniendo suplantación de identidad (BEC).'],
    ['17 · Script de llamada de descubrimiento de 15 minutos', 'Armá un guion estructurado en 4 bloques para una reunión B2B de 15 minutos: 1) contexto (2 min), 2) cuantificación del costo del problema (5 min), 3) demostración en vivo (5 min), 4) cierre de piloto acotado (3 min).'],
    ['18 · Respuesta multilingüe para Hoteles y Turismo', 'Traducí y adaptá esta respuesta de reserva directa de hotel al portugués brasileño e inglés manteniendo tono cálido, destacando beneficio por reservar directo por WhatsApp sin comisiones de portales.'],
    ['19 · Pitch de Programa Partner (Comisión recurrente 15–20%)', 'Redactá un mensaje breve para dueños de agencias o estudios contables proponiendo una alianza comercial donde nosotros implementamos agentes de IA para sus clientes y ellos cobran 15% a 20% recurrente mensual.'],
    ['20 · Auditoría rápida de embudo de WhatsApp', 'Analizá estas 10 conversaciones reales de WhatsApp [PEGAR ANONIMIZADAS] e identificá en qué mensaje exacto se caen los clientes, qué preguntas frecuentes no estamos respondiendo rápido y qué 3 mejoras suben la conversión hoy.'],
    ['21 · Cotización exprés para Eventos y Catering', 'Creá una plantilla de cotización automática por WhatsApp que tome fecha, cantidad de invitados y tipo de evento, calcule 2 paquetes (Estándar y Premium) y envíe el resumen listo para confirmar seña.'],
    ['22 · Inscripción automática 24/7 para Academias y Gimnasios', 'Diseñá un guion conversacional que informe horarios, cuotas y promociones de inscripción y agende automáticamente una clase de prueba gratuita para el mismo día o el siguiente.'],
    ['23 · Control de presupuestos de obra (Constructoras)', 'Armá una matriz de alerta para comparar facturas de subcontratistas y materiales contra el presupuesto base de obra, marcando desvíos superiores al 5% antes de aprobar el pago.'],
    ['24 · Reseñas y referidos automáticos post-venta', 'Escribí un mensaje para enviar 7 días después de entregar un servicio exitoso, pidiendo calificación del 1 al 5 y, si responde 5, invitándolo a referir a un colega con un beneficio mutuo.'],
    ['25 · Plan de automatización en 30 días para PyMEs', 'Basado en una empresa de [CANTIDAD] empleados del rubro [RUBRO], priorizá las 3 tareas repetitivas con mayor retorno rápido para automatizar primero con Agentes de IA en las próximas 2 semanas.']
  ];

  const itemsHtml = prompts
    .map(
      ([t, body]) => `
      <div class="pcard">
        <div class="ptitle">${t}</div>
        <div class="pbody">${body}</div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Pack 25 Prompts IA para Empresas — Vektor IA (Vortex IA)</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:0 auto;padding:28px 18px 60px;background:#070b14;color:#f8fafc;line-height:1.55}
    .hdr{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid rgba(148,163,184,0.22);margin-bottom:24px}
    h1{font-size:28px;font-weight:900;margin-bottom:6px}
    .sub{color:#94a3b8;font-size:15px}
    .actions{display:flex;gap:10px;flex-wrap:wrap}
    .btn{padding:10px 16px;border-radius:10px;font-weight:800;font-size:14px;text-decoration:none;border:none;cursor:pointer}
    .b1{background:linear-gradient(90deg,#10b981,#38bdf8);color:#05111a}
    .b2{background:#25d366;color:#052010}
    .b3{background:#1e293b;color:#fff}
    .pcard{background:#0f172a;border:1px solid rgba(148,163,184,0.2);border-radius:14px;padding:18px 20px;margin-bottom:14px}
    .ptitle{font-size:15px;font-weight:800;color:#38bdf8;margin-bottom:8px}
    .pbody{font-size:14.5px;color:#e2e8f0;background:#070b14;padding:12px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.14)}
    .foot{margin-top:28px;padding:22px;border-radius:16px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.4);text-align:center}
    @media print { body{background:#fff;color:#111} .pcard{background:#f8fafc;border-color:#cbd5e1;break-inside:avoid} .pbody{background:#fff;color:#111} .actions{display:none} }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>🚀 Pack de 25 Prompts IA para Empresas</h1>
      <div class="sub">Preparado por <strong>Vektor IA (Vortex IA)</strong> · @vortexiauy4 · vektor-agents.cloud.run</div>
    </div>
    <div class="actions">
      <button class="btn b1" onclick="window.print()">🖨️ Guardar como PDF</button>
      <a class="btn b2" href="${WA_SHARE_URL}" target="_blank" rel="noopener">📲 Compartir por WhatsApp</a>
      <a class="btn b3" href="/recursos">← Volver a Recursos</a>
    </div>
  </div>
  ${itemsHtml}
  <div class="foot">
    <strong>¿Querés que estos flujos funcionen 100 % solos 24/7 en tu WhatsApp y administración?</strong><br/>
    Probá nuestro Agente IA oficial en vivo al <strong>+598 97 973 221</strong> o seguinos en <a href="${IG_URL}" style="color:#6ee7b7">@vortexiauy4</a>.<br/><br/>
    <a class="btn b2" href="${WA_SHARE_URL}" target="_blank" rel="noopener">📲 Enviarle este PDF gratis a un colega</a>
  </div>
</body>
</html>`;
}

export function renderGuionesWhatsappHtml() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Guía & Guiones de Cierre por WhatsApp 24/7 — Vektor IA (Vortex IA)</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:840px;margin:0 auto;padding:28px 18px 60px;background:#070b14;color:#f8fafc;line-height:1.6}
    .hdr{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid rgba(148,163,184,0.22);margin-bottom:24px}
    h1{font-size:28px;font-weight:900;margin-bottom:6px}
    h2{font-size:19px;color:#10b981;margin:24px 0 10px}
    .box{background:#0f172a;border:1px solid rgba(148,163,184,0.2);border-radius:14px;padding:18px 20px;margin-bottom:14px}
    .quote{background:#070b14;border-left:4px solid #38bdf8;padding:12px 16px;border-radius:8px;color:#e2e8f0;margin-top:10px;font-size:14.5px}
    .btn{display:inline-block;padding:10px 16px;border-radius:10px;font-weight:800;font-size:14px;text-decoration:none;border:none;cursor:pointer}
    .b1{background:linear-gradient(90deg,#10b981,#38bdf8);color:#05111a}
    .b2{background:#25d366;color:#052010}
    .b3{background:#1e293b;color:#fff}
    @media print { body{background:#fff;color:#111} .box{background:#f8fafc;border-color:#cbd5e1} .quote{background:#fff;color:#111} .no-print{display:none} }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>📲 Guía de Cierre por WhatsApp 24/7</h1>
      <div style="color:#94a3b8;font-size:14px">Sistema de 4 pasos · <strong>Vektor IA (Vortex IA)</strong> · @vortexiauy4</div>
    </div>
    <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn b1" onclick="window.print()">🖨️ Guardar PDF</button>
      <a class="btn b2" href="${WA_SHARE_URL}" target="_blank" rel="noopener">📲 Compartir</a>
      <a class="btn b3" href="/recursos">← Recursos</a>
    </div>
  </div>

  <div class="box">
    <h2>Paso 1 · Respuesta en menos de 10 segundos (regla de oro)</h2>
    <p>El 42 % de las consultas llegan fuera de horario. Nunca uses menús rígidos de "Marque 1". Saludá natural, validá lo que busca y hacé 1 pregunta corta:</p>
    <div class="quote">"¡Hola! Qué gusto saludarte 👋 Contame brevemente de qué rubro es tu empresa y qué proceso querés agilizar primero (ventas por WhatsApp, facturas o agenda), así te digo exactamente cómo podemos ayudarte."</div>
  </div>

  <div class="box">
    <h2>Paso 2 · Calificación sin interrogatorio (filtrar curiosos)</h2>
    <p>Antes de pasar un lead a un vendedor humano, tu agente confirma 2 datos clave: qué volumen maneja hoy y correo para recibir propuesta formal:</p>
    <div class="quote">"Perfecto. Para enviarte una cotización clara y adaptada a tu volumen, ¿a qué correo preferís que te la mande ahora mismo?"</div>
  </div>

  <div class="box">
    <h2>Paso 3 · Cierre con 2 opciones concretas de agenda</h2>
    <p>Nunca cierres con "¿cuándo te queda bien?". Ofrecé siempre 2 franjas específicas para multiplicar la tasa de agendamiento:</p>
    <div class="quote">"Ya te envié la propuesta a tu correo 📧 Si querés verlo funcionando en vivo 15 minutos, tengo lugar el jueves a las 10:30 o a las 16:00 hs. ¿Cuál te queda mejor?"</div>
  </div>

  <div class="box">
    <h2>Paso 4 · Seguimiento automático a las 48 horas</h2>
    <p>El 80 % de los cierres B2B ocurre en el seguimiento. Si no agendó en 48 h, dispará un mensaje amable sin presión:</p>
    <div class="quote">"Hola [Nombre], ¿cómo venís con esto? Te escribo rápido para saber si preferís arrancar el piloto de 14 días (10 días de armado + 4 en vivo) esta semana o lo dejamos para el mes próximo. ¡Sin compromiso!"</div>
  </div>

  <div class="box" style="text-align:center;border-color:rgba(16,185,129,0.5)">
    <h2>⚡ Probalo funcionando AHORA en tu celular</h2>
    <p style="margin-bottom:14px">Escribile "Hola" a nuestro Agente IA oficial y mirá cómo aplica estos 4 pasos en vivo.</p>
    <a class="btn b2" href="${WA_AGENT_URL}" target="_blank" rel="noopener">Probar WhatsApp IA (+598 97 973 221)</a>
    <a class="btn b1" style="margin-left:8px" href="${IG_URL}" target="_blank" rel="noopener">Seguir @vortexiauy4</a>
  </div>
</body>
</html>`;
}

export function getAuditorTemplateCsv() {
  return [
    'invoice_id,supplier,date,subtotal,iva_rate,iva_amount,total,po_amount,notes',
    'FC-9041,Logistica Sur SA,2027-01-02,1500.00,22,330.00,1830.00,1830.00,Factura correcta',
    'FC-9042,Distribuidora Alfa,2027-01-02,1200.00,22,264.00,1464.00,1464.00,Original',
    'FC-9042,Distribuidora Alfa,2027-01-02,1200.00,22,264.00,1464.00,1464.00,DUPLICADA - detectar con Vektor IA',
    'FC-9043,Insumos Rio SRL,2027-01-03,2000.00,22,520.00,2520.00,2440.00,Error de calculo IVA 22%',
    'FC-9044,Servicios Norte,2027-01-04,850.00,10,85.00,935.00,935.00,IVA minimo 10% correcto',
    'FC-9045,Tech Import UY,2027-01-05,1950.00,22,429.00,2379.00,1980.00,Desvio mayor al 15% vs Orden de Compra',
  ].join('\n');
}
