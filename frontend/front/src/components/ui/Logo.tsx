import React from 'react';

interface LogoProps {
  className?: string;
  size?: number | string;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className}`}
    >
      <defs>
        <linearGradient id="logo-grad-primary" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="logo-grad-secondary" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      
      {/* Outer hexagonal gear casing representing industrial factories */}
      <path
        d="M24 4L39.5885 13V31L24 40L8.41154 31V13L24 4Z"
        stroke="url(#logo-grad-primary)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      
      {/* Parallel flow symbols representing data routing, attendance, and workflow */}
      <path
        d="M16 18L23 24L16 30"
        stroke="url(#logo-grad-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      <path
        d="M24.5 15.5L32.5 24L24.5 32.5"
        stroke="#ffffff"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
      
      {/* Core glowing dot representing real-time monitoring */}
      <circle cx="24" cy="24" r="2" fill="#06b6d4" className="animate-pulse" />
    </svg>
  );
};
export default Logo;
