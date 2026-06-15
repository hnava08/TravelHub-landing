import { motion } from 'framer-motion';
import Reveal from './Reveal';
import './ProblemSolution.css';

const painPoints = [
  {
    title: 'Información dispersa',
    text: 'Blogs, redes, PDFs y sitios institucionales sin conexión entre sí.',
  },
  {
    title: 'Rutas ineficientes',
    text: 'Traslados innecesarios por planificar visitas sin orden geográfico.',
  },
  {
    title: 'Reservas improvisadas',
    text: 'Tours y experiencias reservados a último momento, más caros y estresantes.',
  },
];

const solutions = [
  {
    title: 'Itinerario unificado',
    text: 'Catálogo verificado, mapa interactivo y constructor por días en un solo panel.',
  },
  {
    title: 'Rutas optimizadas',
    text: 'Orden de visitas sugerido según proximidad y tiempos de traslado estimados.',
  },
  {
    title: 'Operadores locales integrados',
    text: 'Enlaces de reserva directos a guías, hoteles y experiencias del destino.',
  },
];

export default function ProblemSolution() {
  return (
    <section className="problem-solution" id="problema">
      <div className="container">
        <Reveal className="problem-solution__header" as="header">
          <span className="section-label">Problema y solución</span>
          <h2 className="section-title">
            La planificación fragmentada cuesta tiempo, dinero y experiencias
          </h2>
          <p className="section-subtitle">
            El 74 % de los viajeros consulta entre 5 y 12 fuentes antes de armar un
            itinerario. TravelHub convierte ese caos en un flujo claro y accionable.
          </p>
        </Reveal>

        <div className="problem-solution__grid">
          <Reveal direction="left" delay={0.05}>
            <motion.article
              className="problem-solution__card problem-solution__card--pain"
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
            >
              <figure className="problem-solution__figure">
                <img
                  src="/images/sections/problema.jpg"
                  alt="Persona abrumada revisando múltiples opciones de viaje en su laptop"
                  width={600}
                  height={400}
                  loading="lazy"
                />
              </figure>
              <div className="problem-solution__body">
                <h3>Puntos de dolor</h3>
                <ul>
                  {painPoints.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          </Reveal>

          <Reveal direction="fade" delay={0.15}>
            <span className="problem-solution__connector" aria-hidden="true">
              →
            </span>
          </Reveal>

          <Reveal direction="right" delay={0.1}>
            <motion.article
              className="problem-solution__card problem-solution__card--solution"
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
            >
              <figure className="problem-solution__figure">
                <img
                  src="/images/sections/solucion.jpg"
                  alt="Viajeros disfrutando un road trip con itinerario organizado"
                  width={600}
                  height={400}
                  loading="lazy"
                />
              </figure>
              <div className="problem-solution__body">
                <h3>Cómo lo resuelve TravelHub</h3>
                <ul>
                  {solutions.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
