import './Marquee.css';

const items = [
  'Itinerarios unificados',
  'Mapa interactivo',
  'Rutas optimizadas',
  'Modo colaborativo',
  'Exportación PDF',
  'Operadores locales',
  'Panel DMO',
  'Multilingüe ES / EN',
];

export default function Marquee() {
  const track = [...items, ...items];

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {track.map((item, index) => (
          <span key={`${item}-${index}`} className="marquee__item">
            {item}
            <span className="marquee__dot">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
