const byCategory = {
  naturaleza: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=640&auto=format&fit=crop&q=80',
  cultural: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=640&auto=format&fit=crop&q=80',
  gastronomica: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=640&auto=format&fit=crop&q=80',
  gastronómica: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=640&auto=format&fit=crop&q=80',
  aventura: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=640&auto=format&fit=crop&q=80',
  mixta: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=640&auto=format&fit=crop&q=80',
  playa: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=640&auto=format&fit=crop&q=80',
  montaña: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=640&auto=format&fit=crop&q=80',
  montana: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=640&auto=format&fit=crop&q=80',
  ciudad: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=640&auto=format&fit=crop&q=80',
  historia: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=640&auto=format&fit=crop&q=80',
  experiencia: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=640&auto=format&fit=crop&q=80',
  tour: 'https://images.unsplash.com/photo-1527635569098-3a524a0e5933?w=640&auto=format&fit=crop&q=80',
  taller: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=640&auto=format&fit=crop&q=80',
  degustacion: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=640&auto=format&fit=crop&q=80',
  viaje: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=640&auto=format&fit=crop&q=80',
  ruta: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=640&auto=format&fit=crop&q=80',
};

const fallback = 'https://images.unsplash.com/photo-1476514525535-07fb3b4e5d1f?w=640&auto=format&fit=crop&q=80';

function hashLabel(label = '') {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = (hash << 5) - hash + label.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCatalogImage(item = {}, kind = 'atractivo') {
  const keys = [
    item.categoria,
    item.tipo_ruta,
    item.zona,
    item.destino,
    item.nombre,
    kind,
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  for (const key of keys) {
    if (byCategory[key]) return byCategory[key];
    const partial = Object.keys(byCategory).find((k) => key.includes(k) || k.includes(key));
    if (partial) return byCategory[partial];
  }

  if (kind === 'experiencia') {
    return byCategory.experiencia;
  }

  const label = item.nombre || item.nombre_viaje || item.destino || kind;
  const pool = Object.values(byCategory);
  return pool[hashLabel(label) % pool.length] || fallback;
}
