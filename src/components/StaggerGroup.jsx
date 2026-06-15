import { motion, useReducedMotion } from 'framer-motion';
import { staggerContainer } from '../motion/variants';

export default function StaggerGroup({
  children,
  className,
  as = 'div',
  stagger = 0.12,
  delayChildren = 0.08,
  once = true,
  amount = 0.15,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const Static = as;
  const MotionComponent = motion[as] ?? motion.div;

  if (shouldReduceMotion) {
    return (
      <Static className={className} {...rest}>
        {children}
      </Static>
    );
  }

  return (
    <MotionComponent
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={staggerContainer(stagger, delayChildren)}
      {...rest}
    >
      {children}
    </MotionComponent>
  );
}
