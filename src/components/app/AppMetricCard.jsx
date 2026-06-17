import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import AppIcon from './AppIcon';
import './AppMetricCard.css';

const accents = {
  teal: 'app-metric--teal',
  coral: 'app-metric--coral',
  gold: 'app-metric--gold',
  sand: 'app-metric--sand',
};

export default function AppMetricCard({ value, label, icon, accent = 'teal', delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  const numericValue = Number(value) || 0;

  return (
    <motion.li
      className={`app-metric ${accents[accent] ?? accents.teal}`}
      initial={shouldReduceMotion ? false : { opacity: 1, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.02 }}
    >
      <span className="app-metric__icon" aria-hidden="true">
        <AppIcon name={icon} size={22} />
      </span>
      <strong>{numericValue}</strong>
      <span>{label}</span>
      <span className="app-metric__glow" aria-hidden="true" />
    </motion.li>
  );
}

export function QuickActionGrid({ actions }) {
  return (
    <ul className="app-quick-actions">
      {actions.map((action) => (
        <li key={action.to}>
          <Link to={action.to} className={`app-quick-action app-quick-action--${action.accent}`}>
            <span className="app-quick-action__icon" aria-hidden="true">
              <AppIcon name={action.icon} size={22} />
            </span>
            <span className="app-quick-action__text">
              <strong>{action.title}</strong>
              <small>{action.subtitle}</small>
            </span>
            <span className="app-quick-action__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
