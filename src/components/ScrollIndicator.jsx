import { motion, useReducedMotion } from 'framer-motion';
import './ScrollIndicator.css';

export default function ScrollIndicator() {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) return null;

  return (
    <motion.a
      href="#problema"
      className="scroll-indicator"
      aria-label="Desplazarse a la siguiente sección"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
    >
      <span className="scroll-indicator__text">Explorar</span>
      <motion.span
        className="scroll-indicator__chevron"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        ↓
      </motion.span>
    </motion.a>
  );
}
