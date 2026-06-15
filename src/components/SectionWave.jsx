import './SectionWave.css';

export default function SectionWave({ flip = false, tone = 'cream' }) {
  return (
    <div
      className={`section-wave section-wave--${tone} ${flip ? 'section-wave--flip' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0,32 C320,90 640,-10 960,32 C1200,60 1320,40 1440,32 L1440,80 L0,80 Z" />
      </svg>
    </div>
  );
}
