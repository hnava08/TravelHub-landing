import { motion, useReducedMotion } from 'framer-motion';
import Reveal from './Reveal';
import './SocialProof.css';

const metrics = [
  { value: '74%', label: 'de viajeros planifica en línea', color: 'gold' },
  { value: '5–12', label: 'fuentes consultadas por viaje', color: 'coral' },
  { value: '3–6 h', label: 'ahorradas por itinerario', color: 'teal' },
  { value: '15M+', label: 'viajeros potenciales en LATAM', color: 'gold' },
];

const testimonials = [
  {
    quote:
      'Antes armaba mi ruta en Excel y WhatsApp. Con TravelHub organicé 5 días en Santa Cruz en una tarde, con mapa y reservas listas.',
    name: 'Camila R.',
    role: 'Turista · Argentina',
    avatar: '/images/testimonials/camila.jpg',
    accent: 'coral',
  },
  {
    quote:
      'Como operador local, ahora mis tours aparecen en itinerarios oficiales del destino. La visibilidad subió sin invertir en un portal propio.',
    name: 'Marco V.',
    role: 'Guía certificado · Bolivia',
    avatar: '/images/testimonials/marco.jpg',
    accent: 'teal',
  },
  {
    quote:
      'El panel DMO nos permitió publicar rutas gastronómicas y culturales verificadas. Los visitantes llegan mejor informados y más satisfechos.',
    name: 'Lucía M.',
    role: 'Oficina de Turismo · Santa Cruz',
    avatar: '/images/testimonials/lucia.jpg',
    accent: 'gold',
  },
];

export default function SocialProof() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="social-proof" id="testimonios">
      <div className="social-proof__glow social-proof__glow--left" aria-hidden="true" />
      <div className="social-proof__glow social-proof__glow--right" aria-hidden="true" />

      <div className="container">
        <Reveal className="social-proof__header" as="header">
          <span className="section-label">Prueba social</span>
          <h2 className="section-title">Resultados que respaldan la propuesta</h2>
        </Reveal>

        <ul className="social-proof__metrics" aria-label="Métricas del sector">
          {metrics.map((metric, index) => (
            <motion.li
              key={metric.label}
              className={`social-proof__metric social-proof__metric--${metric.color}`}
              initial={{ y: 28 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.05, y: -4 }}
            >
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </motion.li>
          ))}
        </ul>

        <div className="social-proof__grid">
          {testimonials.map((item, index) => (
            <motion.blockquote
              key={item.name}
              className={`social-proof__card social-proof__card--${item.accent}`}
              initial={{ y: 32 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { y: -8, transition: { duration: 0.25 } }
              }
            >
              <p className="social-proof__quote">&ldquo;{item.quote}&rdquo;</p>
              <footer className="social-proof__author">
                <img src={item.avatar} alt="" width={48} height={48} loading="lazy" />
                <div>
                  <cite>{item.name}</cite>
                  <span>{item.role}</span>
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </div>

        <Reveal direction="scale" delay={0.05}>
          <figure className="social-proof__photo">
            <img
              src="/images/sections/testimonios.jpg"
              alt="Grupo de turistas felices en un destino natural"
              width={1200}
              height={400}
              loading="lazy"
            />
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
