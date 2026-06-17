export function markersFromViaje(viaje) {
  const markers = [];

  viaje?.dias?.forEach((dia) => {
    dia.eventos?.forEach((evento) => {
      const lat = evento.latitud ?? evento.atractivo?.latitud;
      const lng = evento.longitud ?? evento.atractivo?.longitud;

      if (lat != null && lng != null) {
        markers.push({
          lat: Number(lat),
          lng: Number(lng),
          label: evento.titulo,
          day: dia.numero_dia,
        });
      }
    });
  });

  return markers;
}

export function markersFromAtractivos(atractivos = []) {
  return atractivos
    .filter((a) => a.latitud != null && a.longitud != null)
    .map((a, index) => ({
      lat: Number(a.latitud),
      lng: Number(a.longitud),
      label: a.nombre,
      order: a.pivot?.orden ?? index + 1,
    }));
}

export function markersFromDay(dia) {
  return (dia?.eventos ?? [])
    .map((evento) => {
      const lat = evento.latitud ?? evento.atractivo?.latitud;
      const lng = evento.longitud ?? evento.atractivo?.longitud;
      if (lat == null || lng == null) return null;
      return {
        lat: Number(lat),
        lng: Number(lng),
        label: evento.titulo,
        day: dia.numero_dia,
      };
    })
    .filter(Boolean);
}

export const DEFAULT_MAP_CENTER = { lat: -17.7833, lng: -63.1821 };
