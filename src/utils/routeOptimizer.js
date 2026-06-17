import { getEventCoords } from './geoMath';

/** Orden nearest-neighbor para minimizar traslados (RF optimización por proximidad). */
export function optimizeEventOrder(eventos = []) {
  const withCoords = eventos
    .map((evento) => ({ evento, coords: getEventCoords(evento) }))
    .filter((item) => item.coords);

  const withoutCoords = eventos.filter((e) => !getEventCoords(e));
  if (withCoords.length < 2) return [...eventos];

  const remaining = [...withCoords];
  const ordered = [remaining.shift()];
  while (remaining.length) {
    const last = ordered[ordered.length - 1].coords;
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((item, idx) => {
      const d =
        (item.coords.lat - last.lat) ** 2 + (item.coords.lng - last.lng) ** 2;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  return [...ordered.map((o) => o.evento), ...withoutCoords];
}
