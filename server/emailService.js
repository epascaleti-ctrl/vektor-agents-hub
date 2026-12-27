import nodemailer from 'nodemailer';

export const CENTRAL_EMAIL = 'vortexiauy@gmail.com';
const COPY_EMAILS = ['vortexiauy@gmail.com', 'epascaleti@gmail.com'];

export function getEmailProviderStatus() {
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const hasSmtp = Boolean(process.env.SMTP_PASS);
  const provider = hasResend ? 'resend' : hasSmtp ? 'gmail-smtp' : 'none';
  return {
    configured: hasResend || hasSmtp,
    provider,
    from:
      process.env.EMAIL_FROM ||
      (hasResend
        ? 'Vektor IA — Vortex IA <onboarding@resend.dev>'
        : `Vektor IA — Vortex IA <${process.env.SMTP_USER || CENTRAL_EMAIL}>`),
    centralEmail: CENTRAL_EMAIL,
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildQuoteEmailHtml({
  contactName,
  companyName,
  vertical,
  estimatedMonthlyUsd,
  phone,
  notes,
}) {
  const safeName = escapeHtml(contactName || 'Hola');
  const safeCompany = escapeHtml(companyName || 'tu empresa');
  const vName = escapeHtml(vertical?.name || 'Agentes de IA a medida');
  const vTagline = escapeHtml(
    vertical?.tagline || 'Soluciones de IA con precios atados a resultados medibles.'
  );
  const baseUsd = Number(vertical?.baseMonthlyUsd) || 1100;
  const estUsd = Number(estimatedMonthlyUsd) || baseUsd;
  const weeks = Number(vertical?.implementationWeeks) || 3;
  const deliverables = Array.isArray(vertical?.deliverables)
    ? vertical.deliverables
    : [
        'Arquitectura e integración llave en mano con tus canales y sistemas actuales',
        'Tablero de métricas auditables, ROI y trazabilidad completa',
        'Soporte y ajuste continuo en español',
      ];
  const delivHtml = deliverables
    .slice(0, 4)
    .map(
      (d) =>
        `<li style="margin:6px 0;color:#2c3442;">${escapeHtml(d)}</li>`
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
  <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
    <div style="background:#0b1019;padding:26px 28px;color:#ffffff;">
      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#7ee2be;font-weight:700;">VEKTOR IA · DESARROLLADO POR VORTEX IA</div>
      <h1 style="margin:8px 0 4px;font-size:22px;line-height:1.3;">Propuesta y Cotización Estimada</h1>
      <p style="margin:0;font-size:14px;color:#cbd5e1;">Preparada para ${safeName} (${safeCompany})</p>
    </div>

    <div style="padding:26px 28px;line-height:1.6;font-size:14.5px;">
      <p style="margin-top:0;">Hola <strong>${safeName}</strong>,</p>
      <p>Gracias por conversar con nuestro equipo de <strong>Vektor IA (Vortex IA)</strong>. Te compartimos el resumen oficial de la solución conversada:</p>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;margin:18px 0;">
        <div style="font-size:12px;text-transform:uppercase;color:#0d6e52;font-weight:700;">Solución Seleccionada</div>
        <div style="font-size:18px;font-weight:700;margin:4px 0 6px;color:#0f172a;">${vName}</div>
        <div style="font-size:13.5px;color:#475569;margin-bottom:12px;">${vTagline}</div>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;">
          <tr>
            <td style="padding:6px 0;color:#64748b;">Plan mensual estimado (por resultado):</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#0f172a;">desde $${estUsd.toLocaleString('en-US')} USD/mes</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Suscripción estándar de catálogo:</td>
            <td style="padding:6px 0;text-align:right;font-weight:600;color:#334155;">desde $${baseUsd.toLocaleString('en-US')} USD/mes</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Despliegue completo estimado:</td>
            <td style="padding:6px 0;text-align:right;font-weight:600;color:#334155;">${weeks} semanas</td>
          </tr>
        </table>
      </div>

      <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px 18px;margin:18px 0;">
        <div style="font-size:13px;font-weight:700;color:#065f46;margin-bottom:6px;">Piloto Acotado de 14 días — Estructura en 2 Etapas ($1,500 a $2,500 USD · 50% / 50%)</div>
        <ul style="margin:0;padding-left:18px;font-size:13.5px;color:#064e3b;">
          <li style="margin:4px 0;"><strong>Días 1 al 10 (10 días — Relevamiento y armado):</strong> juntamos toda la información de tu negocio, catálogos, reglas e integraciones y entrenamos el agente a medida.</li>
          <li style="margin:4px 0;"><strong>Días 11 al 14 (4 días — Prueba real en vivo):</strong> probamos el agente con clientes o datos reales midiendo 1 KPI concreto y garantizado + entrega de reporte de resultados.</li>
        </ul>
      </div>

      <p style="margin:14px 0 6px;font-weight:700;">Entregables principales incluidos:</p>
      <ul style="margin:0 0 18px;padding-left:18px;font-size:13.5px;">${delivHtml}</ul>

      ${notes ? `<p style="font-size:12.5px;color:#64748b;background:#f8fafc;padding:10px 12px;border-radius:8px;"><strong>Contexto registrado:</strong> ${escapeHtml(notes.slice(0, 360))}</p>` : ''}

      <div style="margin:24px 0 10px;text-align:center;">
        <a href="https://wa.me/59897973221?text=Hola%2C%20recib%C3%AD%20la%20cotizaci%C3%B3n%20de%20Vektor%20IA%20y%20quiero%20agendar%2015%20minutos" style="display:inline-block;background:#0d6e52;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;margin:4px;">Agendar 15 min por WhatsApp</a>
        <a href="https://vektor-agents.cloud.run" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;margin:4px;">Explorar Plataforma Vektor IA</a>
      </div>

      <p style="font-size:12.5px;color:#64748b;margin-top:20px;border-top:1px solid #e5e7eb;padding-top:14px;">
        ¿Preferís responder por correo? Simplemente contestá a <strong>${CENTRAL_EMAIL}</strong> o escribinos por WhatsApp al <strong>+598 97 973 221</strong>.<br/>
        <strong>Vektor IA</strong> · Plataforma desarrollada por <strong>Vortex IA</strong> (Uruguay · LATAM · España)${phone ? ` · Ref. WA +${escapeHtml(phone)}` : ''}
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendCommercialQuoteEmail({
  to,
  contactName,
  companyName,
  vertical,
  estimatedMonthlyUsd,
  phone,
  notes,
}) {
  const status = getEmailProviderStatus();
  if (!status.configured) {
    return { sent: false, reason: 'email_not_configured' };
  }

  const cleanTo = String(to || '').trim().toLowerCase();
  if (!cleanTo || cleanTo.endsWith('@vektor-agents.cloud.run')) {
    return { sent: false, reason: 'invalid_recipient' };
  }

  const subject = `Propuesta Vektor IA (Vortex IA) — ${vertical?.name || 'Agentes IA'} para ${companyName || contactName || 'tu empresa'}`;
  const html = buildQuoteEmailHtml({
    contactName,
    companyName,
    vertical,
    estimatedMonthlyUsd,
    phone,
    notes,
  });
  const bccList = COPY_EMAILS.filter((addr) => addr.toLowerCase() !== cleanTo);

  // 1. Primary: Resend API
  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: status.from,
        to: [cleanTo],
        bcc: bccList.length > 0 ? bccList : undefined,
        reply_to: CENTRAL_EMAIL,
        subject,
        html,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        `Resend HTTP ${res.status}: ${data?.message || data?.name || 'error enviando correo'}`
      );
    }
    return { sent: true, provider: 'resend', messageId: data?.id || null };
  }

  // 2. Alternative: Gmail / Custom SMTP (vortexiauy@gmail.com)
  const smtpUser = process.env.SMTP_USER || CENTRAL_EMAIL;
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: process.env.SMTP_PASS,
    },
  });
  const info = await transporter.sendMail({
    from: status.from,
    to: cleanTo,
    bcc: bccList.length > 0 ? bccList.join(', ') : undefined,
    replyTo: CENTRAL_EMAIL,
    subject,
    html,
  });
  return { sent: true, provider: 'gmail-smtp', messageId: info?.messageId || null };
}
