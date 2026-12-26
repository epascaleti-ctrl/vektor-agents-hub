import crypto from 'node:crypto';

const UY_OFFSET_MS = -3 * 60 * 60 * 1000; // America/Montevideo (UTC-3, no DST)
const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTH_NAMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DEFAULT_HOURS_UY = [10, 11, 15, 16];

function toUruguayParts(dateUtc) {
  const shifted = new Date(dateUtc.getTime() + UY_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(), // 0-11
    day: shifted.getUTCDate(),
    dayOfWeek: shifted.getUTCDay(), // 0=Sun..6=Sat
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

function fromUruguayParts(year, month, day, hour, minute = 0) {
  const utcMs = Date.UTC(year, month, day, hour, minute, 0) - UY_OFFSET_MS;
  return new Date(utcMs);
}

export function formatSlotSpanish(dateUtc) {
  const p = toUruguayParts(dateUtc);
  const hh = String(p.hour).padStart(2, '0');
  const mm = String(p.minute).padStart(2, '0');
  return `${DAY_NAMES[p.dayOfWeek]} ${p.day} ${MONTH_NAMES[p.month]} — ${hh}:${mm} hs (UY)`;
}

export function toUruguayIso(dateUtc) {
  const p = toUruguayParts(dateUtc);
  const yyyy = String(p.year).padStart(4, '0');
  const mo = String(p.month + 1).padStart(2, '0');
  const dd = String(p.day).padStart(2, '0');
  const hh = String(p.hour).padStart(2, '0');
  const mm = String(p.minute).padStart(2, '0');
  return `${yyyy}-${mo}-${dd}T${hh}:${mm}:00-03:00`;
}

export async function getBookedSlotKeys(adminDb) {
  const taken = new Set();
  if (!adminDb) return taken;
  try {
    const snap = await adminDb
      .collection('bookings')
      .where('status', '==', 'confirmada')
      .get();
    for (const doc of snap.docs) {
      const data = doc.data();
      if (data?.slotKey) taken.add(data.slotKey);
    }
  } catch (err) {
    console.warn('[BookingEngine] Could not load existing bookings:', err.message);
  }
  return taken;
}

export function makeSlotKey(dateUtc) {
  const p = toUruguayParts(dateUtc);
  return `${p.year}-${String(p.month + 1).padStart(2, '0')}-${String(p.day).padStart(2, '0')}_${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

export async function getAvailableSlots(adminDb, count = 4) {
  const taken = await getBookedSlotKeys(adminDb);
  const now = new Date();
  const minStart = new Date(now.getTime() + 60 * 60 * 1000); // at least 1 hour ahead
  const baseParts = toUruguayParts(now);

  const slots = [];
  for (let dayOffset = 0; dayOffset <= 14 && slots.length < count; dayOffset += 1) {
    const probeUtc = fromUruguayParts(baseParts.year, baseParts.month, baseParts.day + dayOffset, 12, 0);
    const dp = toUruguayParts(probeUtc);
    if (dp.dayOfWeek === 0 || dp.dayOfWeek === 6) continue; // Mon-Fri business hours

    for (const hr of DEFAULT_HOURS_UY) {
      const candidate = fromUruguayParts(dp.year, dp.month, dp.day, hr, 0);
      if (candidate.getTime() < minStart.getTime()) continue;
      const key = makeSlotKey(candidate);
      if (taken.has(key)) continue;
      slots.push({
        slotKey: key,
        startUtcIso: candidate.toISOString(),
        startUyIso: toUruguayIso(candidate),
        endUtcIso: new Date(candidate.getTime() + 30 * 60 * 1000).toISOString(),
        label: formatSlotSpanish(candidate),
      });
      if (slots.length >= count) break;
    }
  }
  return slots;
}

function normalizeStr(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const WEEKDAY_MAP = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
};

export function parseRequestedDateTime(rawText, offeredSlots = []) {
  const norm = normalizeStr(rawText).trim();

  // 1. Check numbered pick ("1", "2", "3", "4", "opcion 2", "el 1")
  if (Array.isArray(offeredSlots) && offeredSlots.length > 0) {
    const pickMatch = norm.match(/^(?:opcion|opci[oó]n|el|la|numero|n[uú]mero|#)?\s*([1-4])(?:\b|$)/);
    if (pickMatch) {
      const idx = Number(pickMatch[1]) - 1;
      if (offeredSlots[idx]) {
        return {
          matchedOffered: true,
          slot: offeredSlots[idx],
        };
      }
    }
  }

  // 2. Parse explicit weekday/relative day + hour (e.g., "lunes a las 11", "mañana 15hs", "martes 10:30")
  const hourMatch = norm.match(/(?:a las|las|@)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|hs|h|horas)?\b/);
  let targetDayOffset = null;
  let targetWeekday = null;

  if (norm.includes('hoy')) {
    targetDayOffset = 0;
  } else if (norm.includes('pasado manana')) {
    targetDayOffset = 2;
  } else if (norm.includes('manana')) {
    targetDayOffset = 1;
  } else {
    for (const [name, dow] of Object.entries(WEEKDAY_MAP)) {
      if (norm.includes(name)) {
        targetWeekday = dow;
        break;
      }
    }
  }

  if (targetDayOffset === null && targetWeekday === null) {
    return null;
  }

  const now = new Date();
  const bp = toUruguayParts(now);

  let offsetDays = 1;
  if (targetDayOffset !== null) {
    offsetDays = targetDayOffset;
  } else if (targetWeekday !== null) {
    offsetDays = (targetWeekday - bp.dayOfWeek + 7) % 7;
    if (offsetDays === 0) offsetDays = 7;
  }

  let hour = 11;
  let minute = 0;
  if (hourMatch) {
    hour = Number(hourMatch[1]);
    minute = hourMatch[2] ? Number(hourMatch[2]) : 0;
    const suffix = hourMatch[3] || '';
    if (suffix === 'pm' && hour < 12) hour += 12;
    if (hour >= 1 && hour <= 7 && suffix !== 'am') hour += 12; // e.g., "a las 3" -> 15:00
    if (hour < 8 || hour > 20) hour = 11;
    if (minute !== 0 && minute !== 30) minute = 0;
  }

  const candidate = fromUruguayParts(bp.year, bp.month, bp.day + offsetDays, hour, minute);
  if (candidate.getTime() <= now.getTime() + 15 * 60 * 1000) {
    return null;
  }

  return {
    matchedOffered: false,
    slot: {
      slotKey: makeSlotKey(candidate),
      startUtcIso: candidate.toISOString(),
      startUyIso: toUruguayIso(candidate),
      endUtcIso: new Date(candidate.getTime() + 30 * 60 * 1000).toISOString(),
      label: formatSlotSpanish(candidate),
    },
  };
}

export async function createAutonomousBooking({
  adminDb,
  phone,
  contactName,
  companyName,
  verticalName,
  verticalSlug,
  slot,
}) {
  const taken = await getBookedSlotKeys(adminDb);
  if (taken.has(slot.slotKey)) {
    return { conflict: true };
  }

  const bookingId = `bk_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const icsToken = crypto.randomBytes(10).toString('hex');
  const nowIso = new Date().toISOString();

  const record = {
    id: bookingId,
    icsToken,
    phone,
    contactName: String(contactName || `WhatsApp +${phone}`).slice(0, 120),
    companyName: String(companyName || `Prospecto +${phone}`).slice(0, 120),
    verticalSlug: verticalSlug || 'ventas-atencion-cliente',
    verticalName: verticalName || 'Diagnóstico de Agentes IA',
    slotKey: slot.slotKey,
    slotLabel: slot.label,
    startUtcIso: slot.startUtcIso,
    startUyIso: slot.startUyIso,
    endUtcIso: slot.endUtcIso,
    durationMinutes: 30,
    status: 'confirmada',
    source: 'whatsapp-autonomous',
    icsUrl: `https://vektor-agents.cloud.run/api/bookings/${bookingId}/${icsToken}.ics`,
    googleCalendarUrl: buildGoogleCalendarLink({
      title: `Vektor Agents × ${companyName || contactName || 'Diagnóstico IA'}`,
      startUtcIso: slot.startUtcIso,
      endUtcIso: slot.endUtcIso,
      details: `Reunión de diagnóstico y Piloto 14 días para ${verticalName || 'Agentes IA'}.\nContacto: ${contactName || ''} (+${phone})\nPlataforma: https://vektor-agents.cloud.run`,
    }),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (adminDb) {
    // Cancel any previous active booking for the same phone when rescheduling
    try {
      const prevSnap = await adminDb
        .collection('bookings')
        .where('phone', '==', phone)
        .where('status', '==', 'confirmada')
        .get();
      for (const d of prevSnap.docs) {
        await d.ref.update({ status: 'reprogramada', updatedAt: nowIso });
      }
      await adminDb.collection('bookings').doc(bookingId).set(record);
    } catch (err) {
      console.warn('[BookingEngine] Persist booking error:', err.message);
    }
  }

  return { conflict: false, booking: record };
}

export async function cancelPhoneBookings(adminDb, phone) {
  if (!adminDb) return 0;
  const nowIso = new Date().toISOString();
  let cancelled = 0;
  try {
    const snap = await adminDb
      .collection('bookings')
      .where('phone', '==', phone)
      .where('status', '==', 'confirmada')
      .get();
    for (const d of snap.docs) {
      await d.ref.update({ status: 'cancelada', updatedAt: nowIso });
      cancelled += 1;
    }
  } catch (err) {
    console.warn('[BookingEngine] Cancel booking error:', err.message);
  }
  return cancelled;
}

function toCompactUtc(isoStr) {
  return new Date(isoStr).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildGoogleCalendarLink({ title, startUtcIso, endUtcIso, details }) {
  const dates = `${toCompactUtc(startUtcIso)}/${toCompactUtc(endUtcIso)}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    location: 'https://vektor-agents.cloud.run',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(booking) {
  const dtStart = toCompactUtc(booking.startUtcIso);
  const dtEnd = toCompactUtc(booking.endUtcIso);
  const dtStamp = toCompactUtc(booking.createdAt || new Date().toISOString());
  const escapeIcs = (s) =>
    String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vektor Agents//Autonomous Booking//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@vektor-agents.cloud.run`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(`Vektor Agents — ${booking.verticalName} (${booking.companyName})`)}`,
    `DESCRIPTION:${escapeIcs(`Diagnóstico y Piloto 14 días.\nCliente: ${booking.contactName} (+${booking.phone})\nEmpresa: ${booking.companyName}\nWeb: https://vektor-agents.cloud.run`)}`,
    'LOCATION:https://vektor-agents.cloud.run',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
