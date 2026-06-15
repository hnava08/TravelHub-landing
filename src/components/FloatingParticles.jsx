import { useReducedMotion } from 'framer-motion';
import './FloatingParticles.css';

const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 5) % 95}%`,
  delay: `${(i * 0.7) % 6}s`,
  duration: `${8 + (i % 5) * 2}s`,
  size: 4 + (i % 3) * 2,
  color: ['teal', 'coral', 'gold'][i % 3],
}));

export default function FloatingParticles() {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  return (
    <div className="floating-particles" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className={`floating-particles__dot floating-particles__dot--${p.color}`}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
