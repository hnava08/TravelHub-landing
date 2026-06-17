import { motion } from 'framer-motion';
import Reveal from './Reveal';
import StaggerGroup from './StaggerGroup';
import MagneticButton from './MagneticButton';
import { useI18n } from '../context/I18nContext';
import { saveSelectedPlan, scrollToSection } from '../utils/navigation';
import { getPlanRegisterPath } from '../utils/planStorage';
import { siteImages } from '../config/siteImages';
import { heroItem } from '../motion/variants';
import './Pricing.css';

export default function Pricing() {
  const { t } = useI18n();
  const section = t('landing.pricing');
  const plans = section.plans ?? [];

  const handlePlanClick = (plan) => (event) => {
    saveSelectedPlan(plan.id);
    if (plan.id === 'enterprise') {
      scrollToSection(event, '#contacto', { plan: plan.id });
    }
  };

  return (
    <section className="pricing" id="precios">
      <div className="pricing__bg-shapes" aria-hidden="true">
        <span className="pricing__shape pricing__shape--1" />
        <span className="pricing__shape pricing__shape--2" />
      </div>

      <div className="container">
        <Reveal className="pricing__header" as="header">
          <span className="section-label">{section.sectionLabel}</span>
          <h2 className="section-title">{section.title}</h2>
          <p className="section-subtitle">{section.subtitle}</p>
        </Reveal>

        <StaggerGroup className="pricing__grid" stagger={0.1}>
          {plans.map((plan) => (
            <motion.article
              key={plan.id}
              variants={heroItem}
              className={`pricing__card pricing__card--${plan.accent} ${plan.highlighted ? 'pricing__card--highlighted pricing__card--glow' : ''}`}
              whileHover={{
                y: -12,
                rotate: plan.highlighted ? 0 : 1,
                transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              {plan.highlighted && <span className="pricing__badge">{section.popularBadge}</span>}
              <h3 className="pricing__name">{plan.name}</h3>
              <div className="pricing__price">
                <span className="pricing__currency">$</span>
                <span className="pricing__amount">{plan.price}</span>
                <span className="pricing__period">{plan.period}</span>
              </div>
              <p className="pricing__description">{plan.description}</p>
              <ul className="pricing__features">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <MagneticButton
                to={plan.id === 'enterprise' ? undefined : getPlanRegisterPath(plan.id)}
                href={plan.id === 'enterprise' ? '#contacto' : undefined}
                className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-secondary'} pricing__cta`}
                newTab={plan.id !== 'enterprise'}
                onClick={handlePlanClick(plan)}
              >
                {plan.cta}
              </MagneticButton>
            </motion.article>
          ))}
        </StaggerGroup>

        <Reveal direction="scale" delay={0.1}>
          <figure className="pricing__banner">
            <img src={siteImages.pricing} alt="" width={1200} height={320} loading="lazy" />
            <figcaption>{section.bannerCaption}</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
