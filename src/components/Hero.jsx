import { motion, useReducedMotion } from 'framer-motion';
import FloatingOrbs from './FloatingOrbs';
import FloatingParticles from './FloatingParticles';
import MagneticButton from './MagneticButton';
import ScrollIndicator from './ScrollIndicator';
import { scrollToSection } from '../utils/navigation';
import { heroItem, staggerContainer } from '../motion/variants';
import './Hero.css';

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="hero" id="inicio">
      <FloatingOrbs />
      <FloatingParticles />
      <div className="hero__bg-pattern" aria-hidden="true" />

      <div className="container hero__grid">
        <motion.div
          className="hero__content"
          initial={shouldReduceMotion ? false : 'hidden'}
          animate="visible"
          variants={staggerContainer(0.1, 0.2)}
        >
          <motion.span className="hero__badge" variants={heroItem}>
            SaaS para turismo
          </motion.span>

          <motion.h1 className="hero__title" variants={heroItem}>
            Deja de planear tu viaje en{' '}
            <span className="hero__title-accent">12 pestañas distintas</span>
          </motion.h1>

          <motion.p className="hero__subtitle" variants={heroItem}>
            TravelHub unifica atractivos, mapas, horarios y reservas en un solo
            itinerario inteligente. Planifica rutas optimizadas y comparte tu viaje
            con quien quieras.
          </motion.p>

          <motion.div className="hero__actions" variants={heroItem}>
            <MagneticButton
              href="#registro"
              className="btn btn-primary"
              onClick={(e) => scrollToSection(e, '#registro', { plan: 'freemium' })}
            >
              Inicia tu prueba gratis
            </MagneticButton>
            <MagneticButton
              href="#funcionalidades"
              className="btn btn-secondary"
              onClick={(e) => scrollToSection(e, '#funcionalidades')}
            >
              Ver cómo funciona
            </MagneticButton>
          </motion.div>

          <motion.ul className="hero__stats" aria-label="Métricas destacadas" variants={heroItem}>
            <li>
              <strong>3–6 h</strong>
              <span>ahorro en planificación</span>
            </li>
            <li>
              <strong>1 panel</strong>
              <span>mapa + rutas + reservas</span>
            </li>
            <li>
              <strong>ES / EN</strong>
              <span>contenido multilingüe</span>
            </li>
          </motion.ul>
        </motion.div>

        <motion.div
          className="hero__visual"
          initial={shouldReduceMotion ? false : { scale: 0.92, x: 40 }}
          animate={{ scale: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <figure className="hero__photo">
            <img
              src="/images/sections/hero.jpg"
              alt="Viajero planificando un destino con mapa y cuaderno"
              width={800}
              height={600}
              loading="eager"
            />
            <span className="hero__photo-shine" aria-hidden="true" />
          </figure>

          <motion.aside
            className="hero__mockup"
            aria-label="Vista previa del panel TravelHub"
            animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <header className="hero__mockup-header">
              <span className="hero__mockup-dot" />
              <span className="hero__mockup-dot" />
              <span className="hero__mockup-dot" />
              <span>Mi itinerario · Santa Cruz</span>
            </header>
            <div className="hero__mockup-body">
              <div className="hero__mockup-day">
                <p className="hero__mockup-label">Día 1 · Centro histórico</p>
                <ul>
                  <li>
                    <span className="hero__mockup-pin">1</span>
                    Plaza 24 de Septiembre · 09:00
                  </li>
                  <li>
                    <span className="hero__mockup-pin">2</span>
                    Catedral Metropolitana · 11:30
                  </li>
                  <li>
                    <span className="hero__mockup-pin">3</span>
                    Mercado Los Pozos · 14:00
                  </li>
                </ul>
              </div>
              <div className="hero__mockup-map" aria-hidden="true">
                <motion.div
                  className="hero__mockup-route"
                  animate={shouldReduceMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
              </div>
            </div>
          </motion.aside>
        </motion.div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
