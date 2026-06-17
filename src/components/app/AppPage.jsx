import { motion, useReducedMotion } from 'framer-motion';
import FloatingParticles from '../FloatingParticles';
import AppIcon from './AppIcon';

export default function AppPage({ children, className = '' }) {
  return <div className={`app-page ${className}`.trim()}>{children}</div>;
}

export function AppPageHeader({ label, title, subtitle, icon, children }) {
  return (
    <header className="app-page__header">
      {label && <span className="app-page__label">{label}</span>}
      <div className="app-page__title-row">
        {icon ? (
          <span className="app-page__title-icon" aria-hidden="true">
            <AppIcon name={icon} size={30} />
          </span>
        ) : null}
        <h1>{title}</h1>
      </div>
      {subtitle && <p>{subtitle}</p>}
      {children && <div className="app-page__header-extra">{children}</div>}
    </header>
  );
}

export function AppBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="app-shell__bg" aria-hidden="true">
      <FloatingParticles />
      {!shouldReduceMotion && (
        <>
          <motion.div
            className="app-shell__orb app-shell__orb--teal"
            animate={{ x: [0, 30, -20, 0], y: [0, -40, 20, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="app-shell__orb app-shell__orb--coral"
            animate={{ x: [0, -40, 25, 0], y: [0, 30, -25, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}
    </div>
  );
}

export function AppAlert({ type = 'error', message }) {
  if (!message) return null;

  return (
    <p className={`app-alert app-alert--${type}`} role="alert">
      {message}
    </p>
  );
}

export function AppSkeleton({ rows = 3 }) {
  return (
    <div className="app-skeleton" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="app-skeleton__row" />
      ))}
    </div>
  );
}

export function AppEmpty({ icon = 'sparkles', title, text }) {
  return (
    <div className="app-empty">
      <span className="app-empty__icon" aria-hidden="true">
        <AppIcon name={icon} size={28} />
      </span>
      {title && <strong>{title}</strong>}
      <p>{text}</p>
    </div>
  );
}
