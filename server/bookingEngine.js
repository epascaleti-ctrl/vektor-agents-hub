import crypto from 'node:crypto';

const UY_OFFSET_MS = -3 * 60 * 60 * 1000; // America/Montevideo (UTC-3, no DST)
const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAY_PLURALS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const MONTH_NAMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTH_FULL_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DEFAULT_HOURS_UY = [10, 11, 15, 16];

const MONTH_KEYWORDS = [
  { month: 0, words: ['enero', 'ene'] },
  { month: 1, words: ['febrero', 'feb'] },
  { month: 2, words: ['marzo', 'mar'] },
  { month: 3, words: ['abril', 'abr'] },
  { month: 4, words: ['mayo', 'may'] },
  { month: 5, words: ['junio', 'jun'] },
  { month: 6, words: ['julio', 'jul'] },
  { month: 7, words: ['agosto', 'ago'] },
  { month: 8, words: ['septiembre', 'setiembre', 'sep', 'set'] },
  { month: 9, words: ['octubre', 'oct'] },
  { month: 10, words: ['noviembre', 'nov'] },
  { month: 11, words: ['diciembre', 'dic'] },
];

const WEEKDAY_MAP = {
  domingo: 0,
  domingos: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  sabados: 6,
};

function normalizeStr(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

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
  return `${DAY_NAMES[p.dayOfWeek]} ${p.day} ${MONTH_NAMES[p.month]} ${p.year} — ${hh}:${mm} hs (UY)`;
}

export function formatDateOnlySpanish(dateUtc) {
  const p = toUruguayParts(dateUtc);
  return `${DAY_NAMES[p.dayOfWeek]} ${p.day} ${MONTH_NAMES[p.month]} ${p.year}`;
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

export function makeSlotKey(dateUtc) {
  const p = toUruguayParts(dateUtc);
  return `${p.year}-${String(p.month + 1).padStart(2, '0')}-${String(p.day).padStart(2, '0')}_${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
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

export function parseRequestedMonth(rawText) {
  const norm = normalizeStr(rawText);
  const nowParts = toUruguayParts(new Date());

  if (norm.includes('mes que viene') || norm.includes('proximo mes') || norm.includes('siguiente mes')) {
    const nextM = (nowParts.month + 1) % 12;
    const nextY = nowParts.month === 11 ? nowParts.year + 1 : nowParts.year;
    return { year: nextY, month: nextM, label: `${MONTH_FULL_NAMES[nextM]} ${nextY}` };
  }

  for (const entry of MONTH_KEYWORDS) {
    for (const w of entry.words) {
      const re = new RegExp(`(^|\\s|de\\s)${w}(\\b|$)`);
      if (re.test(norm)) {
        const yearMatch = norm.match(/\b(202[6-9]|203\d)\b/);
        let year = yearMatch ? Number(yearMatch[1]) : nowParts.year;
        if (!yearMatch && entry.month < nowParts.month) {
          year = nowParts.year + 1;
        }
        return {
          year,
          month: entry.month,
          label: `${MONTH_FULL_NAMES[entry.month]} ${year}`,
        };
      }
    }
  }
  return null;
}

export function parseRequestedWeekday(rawText) {
  const norm = normalizeStr(rawText);
  for (const [name, dow] of Object.entries(WEEKDAY_MAP)) {
    const re = new RegExp(`(^|\\s)${name}(\\b|$)`);
    if (re.test(norm)) {
      return {
        dayOfWeek: dow,
        singular: DAY_NAMES[dow].toLowerCase(),
        plural: DAY_PLURALS[dow],
      };
    }
  }
  return null;
}

export async function getWeekdaySlotsForMonth(adminDb, dayOfWeek, targetYearMonth = null) {
  const taken = await getBookedSlotKeys(adminDb);
  const now = new Date();
  const minStart = new Date(now.getTime() + 60 * 60 * 1000);
  const baseParts = toUruguayParts(now);

  const tryMonth = (year, month) => {
    const dayGroups = [];
    for (let day = 1; day <= 31; day += 1) {
      const probe = fromUruguayParts(year, month, day, 12, 0);
      const dp = toUruguayParts(probe);
      if (dp.month !== month || dp.year !== year) break;
      if (dp.dayOfWeek !== dayOfWeek) continue;
      if (month === 0 && day === 1) continue; // Skip Jan 1 holiday

      const freeHours = [];
      for (const hr of DEFAULT_HOURS_UY) {
        const candidate = fromUruguayParts(year, month, day, hr, 0);
        if (candidate.getTime() < minStart.getTime()) continue;
        const key = makeSlotKey(candidate);
        if (taken.has(key)) continue;
        freeHours.push({
          hour: hr,
          slotKey: key,
          startUtcIso: candidate.toISOString(),
          startUyIso: toUruguayIso(candidate),
          endUtcIso: new Date(candidate.getTime() + 30 * 60 * 1000).toISOString(),
          label: formatSlotSpanish(candidate),
        });
      }

      if (freeHours.length > 0) {
        dayGroups.push({
          year,
          month,
          day,
          dateLabel: formatDateOnlySpanish(probe),
          hoursText: freeHours.map((h) => `${String(h.hour).padStart(2, '0')}:00`).join(' · '),
          defaultSlot: freeHours[0],
          freeHours,
        });
      }
    }
    return dayGroups;
  };

  let year = targetYearMonth ? targetYearMonth.year : baseParts.year;
  let month = targetYearMonth ? targetYearMonth.month : baseParts.month;
  let groups = tryMonth(year, month);
  let monthLabel = `${MONTH_FULL_NAMES[month]} ${year}`;

  if (!targetYearMonth && groups.length < 2) {
    const nextMonth = (baseParts.month + 1) % 12;
    const nextYear = baseParts.month === 11 ? baseParts.year + 1 : baseParts.year;
    const nextGroups = tryMonth(nextYear, nextMonth);
    if (groups.length === 0) {
      groups = nextGroups;
      monthLabel = `${MONTH_FULL_NAMES[nextMonth]} ${nextYear}`;
    } else if (nextGroups.length > 0) {
      groups = [...groups, ...nextGroups].slice(0, 5);
      monthLabel = `${MONTH_FULL_NAMES[month]} y ${MONTH_FULL_NAMES[nextMonth]} ${nextYear}`;
    }
  }

  return {
    monthLabel,
    groups,
  };
}

export async function getAvailableSlots(adminDb, count = 4, targetYearMonth = null, startNextWeek = false) {
  const taken = await getBookedSlotKeys(adminDb);
  const now = new Date();
  const minStart = new Date(now.getTime() + 60 * 60 * 1000);
  const baseParts = toUruguayParts(now);

  let startYear = baseParts.year;
  let startMonth = baseParts.month;
  let startDay = baseParts.day;

  if (targetYearMonth) {
    startYear = targetYearMonth.year;
    startMonth = targetYearMonth.month;
    startDay = targetYearMonth.month === 0 ? 2 : 1;
    if (startYear === baseParts.year && startMonth === baseParts.month) {
      startDay = Math.max(startDay, baseParts.day);
    }
  } else if (startNextWeek) {
    const daysUntilNextMonday = ((8 - baseParts.dayOfWeek) % 7) || 7;
    startDay = baseParts.day + daysUntilNextMonday;
  }

  const slots = [];
  for (let dayOffset = 0; dayOffset <= 28 && slots.length < count; dayOffset += 1) {
    const probeUtc = fromUruguayParts(startYear, startMonth, startDay + dayOffset, 12, 0);
    const dp = toUruguayParts(probeUtc);
    if (targetYearMonth && (dp.month !== targetYearMonth.month || dp.year !== targetYearMonth.year)) {
      break;
    }
    if (dp.dayOfWeek === 0 || dp.dayOfWeek === 6) continue;

    const hoursToCheck = targetYearMonth ? [10, 15] : DEFAULT_HOURS_UY;
    for (const hr of hoursToCheck) {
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

export function parseHourMinute(norm) {
  const hourMatch =
    norm.match(/(?:a las|las|@)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|hs|h|horas)?\b/) ||
    norm.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|hs|horas)\b/);
  if (!hourMatch) return { hasHour: false, hour: 11, minute: 0 };
  let hour = Number(hourMatch[1]);
  let minute = hourMatch[2] ? Number(hourMatch[2]) : 0;
  const suffix = hourMatch[3] || '';
  if (suffix === 'pm' && hour < 12) hour += 12;
  if (hour >= 1 && hour <= 7 && suffix !== 'am') hour += 12;
  if (hour < 8 || hour > 20) hour = 11;
  if (minute !== 0 && minute !== 30) minute = 0;
  return { hasHour: true, hour, minute };
}

export function parseRequestedDateTime(rawText, offeredSlots = []) {
  const norm = normalizeStr(rawText).trim();
  const { hasHour, hour, minute } = parseHourMinute(norm);

  // 1. Numbered pick ("1", "2", "3", "4", "2 a las 15", "opcion 2 a las 11")
  if (Array.isArray(offeredSlots) && offeredSlots.length > 0) {
    const pickMatch = norm.match(/^(?:opcion|el|la|numero|#)?\s*([1-5])(?:\b|$)/);
    if (pickMatch) {
      const idx = Number(pickMatch[1]) - 1;
      const chosen = offeredSlots[idx];
      if (chosen) {
        if (hasHour && chosen.startUtcIso) {
          const p = toUruguayParts(new Date(chosen.startUtcIso));
          const adjusted = fromUruguayParts(p.year, p.month, p.day, hour, minute);
          return {
            matchedOffered: true,
            slot: {
              slotKey: makeSlotKey(adjusted),
              startUtcIso: adjusted.toISOString(),
              startUyIso: toUruguayIso(adjusted),
              endUtcIso: new Date(adjusted.getTime() + 30 * 60 * 1000).toISOString(),
              label: formatSlotSpanish(adjusted),
            },
          };
        }
        return {
          matchedOffered: true,
          slot: chosen,
        };
      }
    }

    // 1b. Day-of-month pick matching one of the offered dates (e.g. "el 14 a las 15" when Jueves 14 ene was offered)
    const dayOnlyMatch = norm.match(/^(?:el\s+)?(\d{1,2})\b/);
    if (dayOnlyMatch && !norm.includes('/') && !parseRequestedMonth(norm)) {
      const pickedDay = Number(dayOnlyMatch[1]);
      const matchedDaySlot = offeredSlots.find((s) => {
        if (!s?.startUtcIso) return false;
        return toUruguayParts(new Date(s.startUtcIso)).day === pickedDay;
      });
      if (matchedDaySlot) {
        const p = toUruguayParts(new Date(matchedDaySlot.startUtcIso));
        const finalHour = hasHour ? hour : p.hour;
        const finalMin = hasHour ? minute : p.minute;
        const adjusted = fromUruguayParts(p.year, p.month, p.day, finalHour, finalMin);
        return {
          matchedOffered: true,
          slot: {
            slotKey: makeSlotKey(adjusted),
            startUtcIso: adjusted.toISOString(),
            startUyIso: toUruguayIso(adjusted),
            endUtcIso: new Date(adjusted.getTime() + 30 * 60 * 1000).toISOString(),
            label: formatSlotSpanish(adjusted),
          },
        };
      }
    }
  }

  const now = new Date();
  const bp = toUruguayParts(now);

  // 2. Explicit Spanish date with month name: "15 de enero a las 11", "el 4 de febrero"
  const explicitMonthDate = norm.match(
    /\b(\d{1,2})\s*(?:de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/
  );
  if (explicitMonthDate) {
    const day = Number(explicitMonthDate[1]);
    const monthInfo = parseRequestedMonth(explicitMonthDate[2]);
    if (monthInfo && day >= 1 && day <= 31) {
      const candidate = fromUruguayParts(monthInfo.year, monthInfo.month, day, hour, minute);
      if (candidate.getTime() > now.getTime() + 15 * 60 * 1000) {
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
    }
  }

  // 3. Numeric DD/MM or DD-MM date: "15/01 a las 11", "4/1 15hs"
  const slashDate = norm.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](202\d))?\b/);
  if (slashDate) {
    const day = Number(slashDate[1]);
    const month = Number(slashDate[2]) - 1;
    let year = slashDate[3] ? Number(slashDate[3]) : bp.year;
    if (!slashDate[3] && month < bp.month) year = bp.year + 1;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const candidate = fromUruguayParts(year, month, day, hour, minute);
      if (candidate.getTime() > now.getTime() + 15 * 60 * 1000) {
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
    }
  }

  // 4. Relative day ("hoy", "mañana") OR specific weekday WITH explicit hour ("jueves a las 15")
  let targetDayOffset = null;
  let targetWeekday = null;

  if (norm.includes('hoy')) {
    targetDayOffset = 0;
  } else if (norm.includes('pasado manana')) {
    targetDayOffset = 2;
  } else if (norm.includes('manana')) {
    targetDayOffset = 1;
  } else if (hasHour) {
    // Only auto-book a single weekday immediately when the user ALSO specified an hour ("jueves a las 15").
    // If they just said "para los jueves" / "qué jueves tenés" without an hour, return null so we list all Thursdays of the month!
    const wd = parseRequestedWeekday(norm);
    if (wd) targetWeekday = wd.dayOfWeek;
  }

  if (targetDayOffset === null && targetWeekday === null) {
    return null;
  }

  let offsetDays = 1;
  if (targetDayOffset !== null) {
    offsetDays = targetDayOffset;
  } else if (targetWeekday !== null) {
    offsetDays = (targetWeekday - bp.dayOfWeek + 7) % 7;
    if (offsetDays === 0) offsetDays = 7;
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
      title: `Vektor IA (Vortex IA) × ${companyName || contactName || 'Diagnóstico IA'}`,
      startUtcIso: slot.startUtcIso,
      endUtcIso: slot.endUtcIso,
      details: `Reunión de diagnóstico y Piloto 14 días (10 días relevamiento y armado + 4 días prueba real) para ${verticalName || 'Agentes IA'}.\nContacto cliente: ${contactName || ''} (+${phone})\nVektor IA / Vortex IA: vortexiauy@gmail.com | WhatsApp +598 97 973 221\nPlataforma: https://vektor-agents.cloud.run`,
    }),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (adminDb) {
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
    'PRODID:-//Vektor IA by Vortex IA//Autonomous Booking//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@vektor-agents.cloud.run`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(`Vektor IA (Vortex IA) — ${booking.verticalName} (${booking.companyName})`)}`,
    `DESCRIPTION:${escapeIcs(`Diagnóstico y Piloto 14 días (10 días armado + 4 días prueba real).\nCliente: ${booking.contactName} (+${booking.phone})\nEmpresa: ${booking.companyName}\nContacto Vortex IA: vortexiauy@gmail.com | WhatsApp +598 97 973 221\nWeb: https://vektor-agents.cloud.run`)}`,
    'LOCATION:https://vektor-agents.cloud.run',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
