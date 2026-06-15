import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import CountUp from 'react-countup';
import './AnimatedMetric.css';

export default function AnimatedMetric({ value, label }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const shouldReduceMotion = useReducedMotion();

  const numeric = value.match(/^(\d+)/);
  const suffix = value.replace(/^\d+/, '');

  if (!numeric || shouldReduceMotion) {
    return (
      <motion.li
        ref={ref}
        className="animated-metric"
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <strong>{value}</strong>
        <span>{label}</span>
      </motion.li>
    );
  }

  return (
    <motion.li
      ref={ref}
      className="animated-metric"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <strong>
        {isInView ? (
          <CountUp end={Number(numeric[1])} duration={2.2} suffix={suffix} />
        ) : (
          `0${suffix}`
        )}
      </strong>
      <span>{label}</span>
    </motion.li>
  );
}
