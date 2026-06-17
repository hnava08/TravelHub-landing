const DEMO_BOOKING_HOSTS = new Set([
  'travelhub.demo',
  'itinera.demo',
  'itinera.cloud',
  'localhost',
  '127.0.0.1',
]);

function parseBookingLink(rawLink, fallbackExperienceId) {
  const trimmed = String(rawLink ?? '').trim();
  if (!trimmed) {
    return { mode: 'internal', experienceId: fallbackExperienceId };
  }

  let url;
  try {
    if (trimmed.startsWith('/')) {
      url = new URL(trimmed, typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173');
    } else {
      const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      url = new URL(href);
    }
  } catch {
    return { mode: 'internal', experienceId: fallbackExperienceId };
  }

  const host = url.hostname.toLowerCase();
  const reservaMatch = url.pathname.match(/\/reserva\/(\d+)\/?$/i);
  const experienceId = reservaMatch ? Number(reservaMatch[1]) : fallbackExperienceId;
  const isSameOrigin =
    typeof window !== 'undefined' && url.origin === window.location.origin;
  const isDemoHost = DEMO_BOOKING_HOSTS.has(host) || host.endsWith('.local');

  if (isSameOrigin || isDemoHost || reservaMatch) {
    return { mode: 'portal', experienceId };
  }

  return { mode: 'external', url: url.href };
}

/** Decide cómo abrir la reserva según el enlace configurado. */
export function resolveExperienceBooking(exp) {
  return parseBookingLink(exp?.enlace_reserva, exp?.id_experiencia);
}

export function isRealExternalBookingLink(rawLink) {
  if (!String(rawLink ?? '').trim()) return false;
  return parseBookingLink(rawLink, 0).mode === 'external';
}

export function normalizeBookingUrl(url) {
  const action = parseBookingLink(url, 0);
  return action.mode === 'external' ? action.url : null;
}

export function toApiDatetime(value) {
  if (!value) return null;
  const raw = String(value).trim().replace(' ', 'T');
  if (raw.length === 16) return `${raw}:00`;
  return raw;
}

export function buildReservaPayload(form) {
  const payload = {
    id_viaje: Number(form.id_viaje),
    tipo_reserva: form.tipo_reserva || 'Experiencia',
    proveedor: form.proveedor?.trim() || null,
    codigo_reserva: form.codigo_reserva?.trim() || null,
    origen: form.origen?.trim() || null,
    destino: form.destino?.trim() || null,
    fecha_inicio: toApiDatetime(form.fecha_inicio),
    fecha_fin: toApiDatetime(form.fecha_fin),
    estado: form.estado || 'Activa',
  };

  if (form.id_experiencia) {
    payload.id_experiencia = Number(form.id_experiencia);
  }

  return payload;
}
