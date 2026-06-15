import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './MagneticButton.css';

export default function MagneticButton({
  children,
  className = '',
  href,
  onClick,
  type = 'button',
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const handleMouseMove = (event) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.06;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.06;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = '';
  };

  const sharedProps = {
    ref,
    className: `magnetic-btn ${className}`.trim(),
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    whileTap: shouldReduceMotion ? undefined : { scale: 0.98 },
  };

  if (href) {
    return (
      <motion.a href={href} onClick={onClick} {...sharedProps}>
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} onClick={onClick} {...sharedProps}>
      {children}
    </motion.button>
  );
}
