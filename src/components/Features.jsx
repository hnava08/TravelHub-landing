import { motion, useReducedMotion } from 'framer-motion';
import Reveal from './Reveal';
import { useI18n } from '../context/I18nContext';
import './Features.css';

export default function Features() {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const section = t('landing.features');
  const features = section.items ?? [];

  return (
    <section className="features" id="funcionalidades">
      <div className="container">
        <Reveal className="features__header" as="header">
          <span className="section-label">{section.sectionLabel}</span>
          <h2 className="section-title">{section.title}</h2>
          <p className="section-subtitle">{section.subtitle}</p>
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
