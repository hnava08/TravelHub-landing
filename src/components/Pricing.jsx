import { motion } from 'framer-motion';
import Reveal from './Reveal';
import StaggerGroup from './StaggerGroup';
import MagneticButton from './MagneticButton';
import { scrollToSection } from '../utils/navigation';
import { heroItem } from '../motion/variants';
import './Pricing.css';

const plans = [
  {
    id: 'freemium',
    name: 'Freemium',
    price: '0',
    period: 'para siempre',
    description: 'Ideal para turistas independientes que planifican viajes cortos.',
    features: [
      'Itinerarios de hasta 3 días',
      'Catálogo básico de atractivos',
      'Mapa interactivo con rutas',
      'Exportación PDF limitada',
      'Compartir enlace de solo lectura',
    ],
    cta: 'Comenzar gratis',
    highlighted: false,
    accent: 'teal',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '49',
    period: 'USD / mes',
    description: 'Para operadores locales y guías que publican experiencias.',
    features: [
      'Itinerarios ilimitados',
      'Registro de experiencias con reservas',
      'Estadísticas de visitas',
      'Exportación PDF e ICS completa',
      'Modo colaborativo con edición',
      'Soporte prioritario por email',
    ],
    cta: 'Elegir Pro',
    highlighted: true,
    accent: 'coral',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '120',
    period: 'USD / mes',
    description: 'Para DMOs y oficinas de turismo que gestionan destinos completos.',
    features: [
      'Panel DMO con rutas temáticas',
      'Contenido multilingüe ES / EN',
      'Usuarios administradores ilimitados',
      'Marca personalizada del destino',
      'API de integración',
      'Onboarding y capacitación incluida',
    ],
    cta: 'Contactar ventas',
    highlighted: false,
    accent: 'gold',
  },
];

export default function Pricing() {
  return (
    <section className="pricing" id="precios">
      <div className="pricing__bg-shapes" aria-hidden="true">
        <span className="pricing__shape pricing__shape--1" />
        <span className="pricing__shape pricing__shape--2" />
      </div>

      <div className="container">
        <Reveal className="pricing__header" as="header">
          <span className="section-label">Planes y precios</span>
          <h2 className="section-title">Elige el plan que encaja con tu rol en el ecosistema turístico</h2>
          <p className="section-subtitle">
            Modelo B2B2C: turistas usan la versión gratuita; operadores y DMOs acceden a
            herramientas profesionales con suscripción mensual.
          </p>
        </Reveal>

        <StaggerGroup className="pricing__grid" stagger={0.1}>
          {plans.map((plan) => (
            <motion.article
              key={plan.name}
              variants={heroItem}
              className={`pricing__card pricing__card--${plan.accent} ${plan.highlighted ? 'pricing__card--highlighted pricing__card--glow' : ''}`}
              whileHover={{
                y: -12,
                rotate: plan.highlighted ? 0 : 1,
                transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              {plan.highlighted && <span className="pricing__badge">Más popular</span>}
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
                href="#registro"
                className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-secondary'} pricing__cta`}
                onClick={(event) => scrollToSection(event, '#registro', { plan: plan.id })}
              >
                {plan.cta}
              </MagneticButton>
            </motion.article>
          ))}
        </StaggerGroup>

        <Reveal direction="scale" delay={0.1}>
          <figure className="pricing__banner">
            <img
              src="/images/sections/pricing.jpg"
              alt="Resort turístico con piscina al atardecer representando destinos premium"
              width={1200}
              height={320}
              loading="lazy"
            />
            <figcaption>
              Más de 200 000 viajeros en destinos medianos planifican sin herramienta local unificada.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
