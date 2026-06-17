const EARTH_RADIUS_KM = 6371;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Estima minutos de traslado urbano (~25 km/h promedio). */
export function estimateTravelMinutes(lat1, lng1, lat2, lng2, speedKmh = 25) {
  const km = haversineKm(lat1, lng1, lat2, lng2);
  return Math.max(5, Math.round((km / speedKmh) * 60));
}

export function getEventCoords(evento) {
  const lat = evento?.latitud ?? evento?.atractivo?.latitud;
  const lng = evento?.longitud ?? evento?.atractivo?.longitud;
  if (lat == null || lng == null) return null;
  return { lat: Number(lat), lng: Number(lng) };
}

export function computeLegsForEvents(eventos = []) {
  const legs = [];
  for (let i = 0; i < eventos.length - 1; i += 1) {
    const from = getEventCoords(eventos[i]);
    const to = getEventCoords(eventos[i + 1]);
    if (!from || !to) continue;
    const minutes = estimateTravelMinutes(from.lat, from.lng, to.lat, to.lng);
    const km = haversineKm(from.lat, from.lng, to.lat, to.lng);
    legs.push({
      from: eventos[i].titulo,
      to: eventos[i + 1].titulo,
      minutes,
      km: Number(km.toFixed(1)),
    });
  }
  return legs;
}
