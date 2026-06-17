import { motion, useReducedMotion } from 'framer-motion';
import FloatingOrbs from './FloatingOrbs';
import FloatingParticles from './FloatingParticles';
import MagneticButton from './MagneticButton';
import ScrollIndicator from './ScrollIndicator';
import { useI18n } from '../context/I18nContext';
import { saveSelectedPlan, scrollToSection } from '../utils/navigation';
import { siteImages } from '../config/siteImages';
import { heroItem, staggerContainer } from '../motion/variants';
import './Hero.css';

export default function Hero() {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const hero = t('landing.hero');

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
            {hero.badge}
          </motion.span>

          <motion.h1 className="hero__title" variants={heroItem}>
            {hero.titleBefore}{' '}
            <span className="hero__title-accent">{hero.titleAccent}</span>
          </motion.h1>

          <motion.p className="hero__subtitle" variants={heroItem}>
            {hero.subtitle}
          </motion.p>

          <motion.div className="hero__actions" variants={heroItem}>
            <MagneticButton
              to="/registro"
              className="btn btn-primary"
              newTab
              onClick={() => saveSelectedPlan('freemium')}
            >
              {hero.ctaTry}
            </MagneticButton>
            <MagneticButton
              href="#funcionalidades"
              className="btn btn-secondary"
              onClick={(e) => scrollToSection(e, '#funcionalidades')}
            >
              {hero.ctaHow}
            </MagneticButton>
          </motion.div>

          <motion.ul className="hero__stats" aria-label="Métricas destacadas" variants={heroItem}>
            <li>
              <strong>{hero.stat1Val}</strong>
              <span>{hero.stat1Label}</span>
            </li>
            <li>
              <strong>{hero.stat2Val}</strong>
              <span>{hero.stat2Label}</span>
            </li>
            <li>
              <strong>{hero.stat3Val}</strong>
              <span>{hero.stat3Label}</span>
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
              src={siteImages.hero}
              alt={hero.photoAlt}
              width={800}
              height={600}
              loading="eager"
            />
            <span className="hero__photo-shine" aria-hidden="true" />
          </figure>

          <motion.aside
            className="hero__mockup"
            aria-label={hero.mockupAria}
            animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <header className="hero__mockup-header">
              <span className="hero__mockup-dot" />
              <span className="hero__mockup-dot" />
              <span className="hero__mockup-dot" />
              <span>{hero.mockupHeader}</span>
            </header>
            <div className="hero__mockup-body">
              <div className="hero__mockup-day">
                <p className="hero__mockup-label">{hero.mockupDay}</p>
                <ul>
                  <li>
                    <span className="hero__mockup-pin">1</span>
                    {hero.mockupStop1}
                  </li>
                  <li>
                    <span className="hero__mockup-pin">2</span>
                    {hero.mockupStop2}
                  </li>
                  <li>
                    <span className="hero__mockup-pin">3</span>
                    {hero.mockupStop3}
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
