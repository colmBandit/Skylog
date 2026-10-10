import { useId } from 'react';
import './Logo.css';

// Point on a circle; angles in degrees, 0 = right, -90 = top (SVG y points down).
const point = (cx, cy, r, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

// An orbit ring open at the top, with a hollow node at each end (echoes the original logo).
const Orbit = ({ r, gap, stroke }) => {
  const [x1, y1] = point(24, 26, r, -90 + gap);
  const [x2, y2] = point(24, 26, r, -90 - gap);
  return (
    <g stroke={stroke} strokeWidth="2.6" fill="none" strokeLinecap="round">
      <path d={`M ${x1} ${y1} A ${r} ${r} 0 1 1 ${x2} ${y2}`} />
      <circle cx={x1} cy={y1} r="2.6" fill="var(--bg)" />
      <circle cx={x2} cy={y2} r="2.6" fill="var(--bg)" />
    </g>
  );
};

export const LogoMark = ({ size = 32 }) => {
  const gradientId = useId();
  const stroke = `url(#${gradientId})`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <Orbit r={19} gap={28} stroke={stroke} />
      <Orbit r={11.5} gap={42} stroke={stroke} />
      <circle cx="24" cy="26" r="3" fill="#38bdf8" />
    </svg>
  );
};

const Logo = ({ size = 32, className = '' }) => (
  <span className={`logo ${className}`}>
    <LogoMark size={size} />
    <span className="logo-word">
      Sky<span>Log</span>
    </span>
  </span>
);

export default Logo;
