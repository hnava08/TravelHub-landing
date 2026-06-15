import { motion, useReducedMotion } from 'framer-motion';
import { fadeUp, fadeLeft, fadeRight, fadeIn, scaleIn } from '../motion/variants';

const variantMap = {
  up: fadeUp,
  down: {
    hidden: { opacity: 1, y: -32 },
    visible: fadeUp.visible,
  },
  left: fadeLeft,
  right: fadeRight,
  fade: fadeIn,
  scale: scaleIn,
};

export default function Reveal({
  children,
  className,
  as = 'div',
  direction = 'up',
  delay = 0,
  duration,
  once = true,
  amount = 0.15,
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] ?? motion.div;
  const variants = variantMap[direction] ?? fadeUp;

  if (shouldReduceMotion) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }

  const visible = {
    ...variants.visible,
    transition: {
      ...variants.visible.transition,
      delay,
      ...(duration ? { duration } : {}),
    },
  };

  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin: '0px 0px -40px 0px' }}
      variants={{ hidden: variants.hidden, visible }}
    >
      {children}
    </Component>
  );
}
