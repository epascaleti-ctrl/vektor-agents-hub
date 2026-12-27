import nodemailer from 'nodemailer';

export const CENTRAL_EMAIL = 'vortexiauy@gmail.com';
const COPY_EMAILS = ['vortexiauy@gmail.com'];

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
        <strong>Vektor IA</strong> · Plataforma desarrollada por <strong>Vortex IA</strong> (Uruguay · LATAM · España)${phone ? ` · Ref. WA +${escapeHtml(phone)}` : ''}<br/>
        Seguinos en <a href="https://www.instagram.com/vortexiauy4/" style="color:#0d6e52;font-weight:700;text-decoration:none;">Instagram @vortexiauy4</a> · <a href="https://www.facebook.com/1167221399818795" style="color:#0d6e52;font-weight:700;text-decoration:none;">Facebook Vortex AI</a>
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

function buildFollowUp48hHtml({ contactName, companyName, verticalName, estimatedMonthlyUsd }) {
  const safeName = escapeHtml(contactName || 'Hola');
  const safeCompany = escapeHtml(companyName || 'tu empresa');
  const safeVertical = escapeHtml(verticalName || 'Agentes de IA Vektor IA');
  const estLine = estimatedMonthlyUsd
    ? ` (plan estimado desde <strong>$${Number(estimatedMonthlyUsd).toLocaleString('en-US')} USD/mes</strong>)`
    : '';

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
    <div style="background:#0b1019;padding:22px 26px;color:#ffffff;">
      <div style="font-size:11.5px;letter-spacing:0.08em;text-transform:uppercase;color:#7ee2be;font-weight:700;">VEKTOR IA · VORTEX IA</div>
      <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">¿Pudiste revisar la cotización de ${safeVertical}?</h1>
    </div>
    <div style="padding:24px 26px;line-height:1.6;font-size:14.5px;">
      <p style="margin-top:0;">Hola <strong>${safeName}</strong>,</p>
      <p>Te escribimos brevemente para confirmar que te haya llegado bien la propuesta que te enviamos hace 48 horas para <strong>${safeCompany}</strong> sobre <strong>${safeVertical}</strong>${estLine}.</p>
      <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:13.5px;color:#064e3b;">
        <strong>Recordatorio del Piloto Acotado de 14 días (sin permanencia):</strong><br/>
        • <strong>Días 1 al 10:</strong> relevamos tu operación, cargamos tu información y armamos el agente a medida.<br/>
        • <strong>Días 11 al 14:</strong> 4 días de prueba real en vivo midiendo 1 KPI garantizado.
      </div>
      <p>Si te quedó alguna duda o querés ver una demo aplicada a tu caso en 15 minutos, podés elegir horario directo por WhatsApp o respondernos a este mismo correo.</p>
      <div style="margin:22px 0 10px;text-align:center;">
        <a href="https://wa.me/59897973221?text=Hola%2C%20vi%20el%20seguimiento%20de%20mi%20cotizaci%C3%B3n%20y%20quiero%20agendar%2015%20minutos" style="display:inline-block;background:#0d6e52;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;margin:4px;">Agendar 15 min por WhatsApp</a>
        <a href="https://vektor-agents.cloud.run" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;margin:4px;">Ver Plataforma Vektor IA</a>
      </div>
      <p style="font-size:12.5px;color:#64748b;margin-top:18px;border-top:1px solid #e5e7eb;padding-top:12px;">
        <strong>Equipo Comercial — Vektor IA (Vortex IA)</strong><br/>
        ${CENTRAL_EMAIL} · WhatsApp Oficial: +598 97 973 221<br/>
        <a href="https://www.instagram.com/vortexiauy4/" style="color:#0d6e52;font-weight:700;text-decoration:none;">Instagram @vortexiauy4</a> · <a href="https://www.facebook.com/1167221399818795" style="color:#0d6e52;font-weight:700;text-decoration:none;">Facebook Vortex AI</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendQuoteFollowUp48hEmail({
  to,
  contactName,
  companyName,
  verticalName,
  estimatedMonthlyUsd,
}) {
  const status = getEmailProviderStatus();
  if (!status.configured) {
    return { sent: false, reason: 'email_not_configured' };
  }
  const cleanTo = String(to || '').trim().toLowerCase();
  if (!cleanTo || cleanTo.endsWith('@vektor-agents.cloud.run')) {
    return { sent: false, reason: 'invalid_recipient' };
  }
  const subject = `Seguimiento rápido — Propuesta Vektor IA para ${companyName || contactName || 'tu empresa'}`;
  const html = buildFollowUp48hHtml({
    contactName,
    companyName,
    verticalName,
    estimatedMonthlyUsd,
  });
  const bccList = COPY_EMAILS.filter((addr) => addr.toLowerCase() !== cleanTo);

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
      throw new Error(`Resend HTTP ${res.status}: ${data?.message || data?.name || 'error'}`);
    }
    return { sent: true, provider: 'resend', messageId: data?.id || null };
  }

  const smtpUser = process.env.SMTP_USER || CENTRAL_EMAIL;
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: process.env.SMTP_PASS },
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

export async function runDueQuoteFollowUps(adminDb, { minAgeHours = 48, maxAgeDays = 14, maxPerRun = 15 } = {}) {
  const status = getEmailProviderStatus();
  if (!adminDb || !status.configured) {
    return { configured: status.configured, checked: 0, due: 0, sent: 0, results: [] };
  }

  const snap = await adminDb.collection('whatsappSessions').get();
  const nowMs = Date.now();
  const minMs = minAgeHours * 3600_000;
  const maxMs = maxAgeDays * 86_400_000;

  const candidates = [];
  for (const doc of snap.docs) {
    const s = doc.data() || {};
    const email = String(s.quoteEmailSentTo || '').trim().toLowerCase();
    if (!email || email.endsWith('@vektor-agents.cloud.run')) continue;
    if (s.lastBookingId) continue; // Already booked a meeting
    if (s.followUp48hSentAt) continue; // Already followed up

    const sentIso = s.quoteSentAt || s.updatedAt;
    const sentMs = sentIso ? Date.parse(sentIso) : NaN;
    if (Number.isNaN(sentMs)) continue;
    const ageMs = nowMs - sentMs;
    if (ageMs >= minMs && ageMs <= maxMs) {
      candidates.push({ id: doc.id, ref: doc.ref, data: s, email });
    }
  }

  const due = candidates.slice(0, maxPerRun);
  const results = [];
  const nowIso = new Date().toISOString();

  for (const item of due) {
    try {
      const r = await sendQuoteFollowUp48hEmail({
        to: item.email,
        contactName: item.data.contactName,
        companyName: item.data.companyName,
        verticalName: item.data.quoteVerticalName || item.data.verticalSlug || 'Agentes de IA Vektor IA',
        estimatedMonthlyUsd: item.data.estimatedBudgetUsd,
      });
      if (r.sent) {
        await item.ref.set({ followUp48hSentAt: nowIso, updatedAt: nowIso }, { merge: true });
        const phone = String(item.data.phone || item.id).replace(/[^\d]/g, '');
        if (phone) {
          const propRef = adminDb.collection('proposals').doc(`wa_${phone}`);
          const propSnap = await propRef.get().catch(() => null);
          if (propSnap && propSnap.exists) {
            const prevNotes = String(propSnap.data()?.adminNotes || '');
            await propRef.set(
              {
                adminNotes: `📩 Seguimiento 48h enviado a ${item.email} | ${prevNotes}`.slice(0, 2000),
                updatedAt: nowIso,
              },
              { merge: true }
            );
          }
        }
      }
      results.push({ ok: Boolean(r.sent), id: item.id, to: item.email, messageId: r.messageId || null });
    } catch (err) {
      results.push({ ok: false, id: item.id, to: item.email, error: err.message });
    }
  }

  return {
    configured: true,
    checked: snap.size,
    due: due.length,
    sent: results.filter((r) => r.ok).length,
    results,
  };
}

