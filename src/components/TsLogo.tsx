import { useId } from 'react';

interface TsLogoProps {
  size?: number;
  className?: string;
}

export function TsLogo({ size = 40, className = '' }: TsLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ts-bg-${uid}`;
  const accentId = `ts-accent-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-label="TS Qalqon logotipi"
      role="img"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B2A1F" />
          <stop offset="52%" stopColor="#0F1B2D" />
          <stop offset="100%" stopColor="#16263E" />
        </linearGradient>
        <linearGradient id={accentId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65A377" />
          <stop offset="48%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#E8C56E" />
        </linearGradient>
      </defs>
      <path
        d="M32 4L54 12.5V30.5C54 44.5 44.6 54.6 32 60C19.4 54.6 10 44.5 10 30.5V12.5L32 4Z"
        fill={`url(#${bgId})`}
        stroke={`url(#${accentId})`}
        strokeWidth="2.4"
      />
      <circle
        cx="32"
        cy="30"
        r="19"
        fill="none"
        stroke={`url(#${accentId})`}
        strokeOpacity="0.38"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <line x1="32" y1="9" x2="32" y2="14" stroke="#E8C56E" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="13" y1="30" x2="17" y2="30" stroke="#65A377" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="47" y1="30" x2="51" y2="30" stroke="#60A5FA" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M17.5 21H31.5V25H26.7V40.5H22.3V25H17.5V21Z" fill="#F8FAFC" />
      <path
        d="M44.5 24.5C43.4 22.8 41.3 21.8 38.7 21.8C35.2 21.8 32.8 23.6 32.8 26.4C32.8 29.2 35.1 30.3 38.3 31.1C40.7 31.7 41.6 32.3 41.6 33.7C41.6 35.1 40.3 36.1 38.3 36.1C36.3 36.1 34.7 35.2 33.8 33.6L30.8 36.2C32.2 38.7 34.8 40 38.2 40C42.3 40 45.4 37.9 45.4 34.2C45.4 30.7 42.9 29.4 39.4 28.5C37.2 27.9 36.6 27.3 36.6 26.2C36.6 25.1 37.5 24.4 38.9 24.4C40.4 24.4 41.6 25.1 42.2 26.3L44.5 24.5Z"
        fill={`url(#${accentId})`}
      />
      <path
        d="M24 47.5L29.5 52.5L40 43"
        fill="none"
        stroke="#22C55E"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
