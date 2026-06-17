import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import './MagneticButton.css';

export default function MagneticButton({
  children,
  className = '',
  href,
  to,
  onClick,
  type = 'button',
  disabled = false,
  newTab = false,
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
    whileTap: shouldReduceMotion || disabled ? undefined : { scale: 0.98 },
    disabled,
  };

  if (to) {
    return (
      <motion.div
        ref={ref}
        className="magnetic-btn-wrap"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      >
        <Link
          to={to}
          onClick={onClick}
          className={`magnetic-btn ${className}`.trim()}
          {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </Link>
      </motion.div>
    );
  }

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
