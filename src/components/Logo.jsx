import { useId } from 'react';
import './Logo.css';

export function LogoIcon({ size = 40, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `logo-bg-${uid}`;
  const routeId = `logo-route-${uid}`;

  return (
    <svg
      className={`logo-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#357878" />
          <stop offset="1" stopColor="#1f5454" />
        </linearGradient>
        <linearGradient id={routeId} x1="14" y1="34" x2="34" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d4654a" />
          <stop offset="1" stopColor="#c9a227" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${bgId})`} />

      <path
        d="M24 26C24 26 10 18 7 11"
        stroke="rgba(246,241,233,0.45)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M24 26C24 26 38 18 41 11"
        stroke="rgba(246,241,233,0.45)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M24 26C24 26 24 36 24 41"
        stroke={`url(#${routeId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />

      <circle cx="7" cy="11" r="3.2" fill="#f6f1e9" />
      <circle cx="41" cy="11" r="3.2" fill="#f6f1e9" />
      <circle cx="24" cy="41" r="3.8" fill="#d4654a" />

      <circle cx="24" cy="26" r="7.5" fill="#f6f1e9" />
      <path
        d="M24 19.2C21.4 19.2 19.3 21.2 19.3 23.7C19.3 27.1 24 31.2 24 31.2C24 31.2 28.7 27.1 28.7 23.7C28.7 21.2 26.6 19.2 24 19.2Z"
        fill="#2a6f6f"
      />
      <circle cx="24" cy="23.4" r="1.6" fill="#f6f1e9" />
    </svg>
  );
}

export default function Logo({ size = 40, showWordmark = true, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <LogoIcon size={size} />
      {showWordmark && (
        <span className="logo__wordmark">
          <span className="logo__travel">Travel</span>
          <span className="logo__hub">Hub</span>
        </span>
      )}
    </span>
  );
}
