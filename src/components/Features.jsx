import { motion, useReducedMotion } from 'framer-motion';
import Reveal from './Reveal';
import './Features.css';

const features = [
  {
    title: 'Constructor por días',
    description:
      'Arma tu itinerario arrastrando atractivos a cada día del viaje. Organiza actividades sin hojas de cálculo ni notas sueltas.',
    image: '/images/features/constructor.jpg',
    alt: 'Persona organizando actividades de viaje en una tablet',
    accent: 'coral',
  },
  {
    title: 'Mapa interactivo con rutas',
    description:
      'Visualiza marcadores, rutas sugeridas y tiempos de traslado entre puntos consecutivos en un mapa claro y responsive.',
    image: '/images/features/mapa.jpg',
    alt: 'Mapa digital con rutas de viaje marcadas',
    accent: 'teal',
  },
  {
    title: 'Panel para DMO y operadores',
    description:
      'Oficinas de turismo y operadores locales publican rutas temáticas, experiencias y enlaces de reserva verificados.',
    image: '/images/features/panel.jpg',
    alt: 'Equipo de turismo trabajando en panel digital',
    accent: 'gold',
  },
  {
    title: 'Modo colaborativo',
    description:
      'Comparte tu itinerario con acompañantes mediante enlace de solo lectura o edición conjunta para viajes en grupo.',
    image: '/images/features/colaborativo.jpg',
    alt: 'Grupo de amigos planificando un viaje juntos',
    accent: 'coral',
  },
  {
    title: 'Exportación PDF y calendario',
    description:
      'Lleva tu plan offline exportando a PDF o sincronizando actividades con Google Calendar mediante archivo .ics.',
    image: '/images/features/exportacion.jpg',
    alt: 'Calendario de viaje con fechas y actividades',
    accent: 'teal',
  },
];

export default function Features() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="features" id="funcionalidades">
      <div className="container">
        <Reveal className="features__header" as="header">
          <span className="section-label">Funcionalidades</span>
          <h2 className="section-title">Todo lo que necesitas para planificar sin fricción</h2>
          <p className="section-subtitle">
            Cinco capacidades clave que transforman la investigación dispersa en un
            itinerario accionable, optimizado y compartible.
          </p>
        </Reveal>

        <div className="features__list">
          {features.map((feature, index) => (
            <Reveal
              key={feature.title}
              direction={index % 2 === 0 ? 'left' : 'right'}
              delay={0.05}
            >
              <motion.article
                className={`features__item features__item--${feature.accent} ${index % 2 !== 0 ? 'features__item--reverse' : ''}`}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -6, transition: { duration: 0.25 } }
                }
              >
                <figure className="features__media">
                  <motion.img
                    src={feature.image}
                    alt={feature.alt}
                    width={560}
                    height={360}
                    loading="lazy"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                  />
                </figure>

                <div className="features__content">
                  <span className={`features__index features__index--${feature.accent}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
