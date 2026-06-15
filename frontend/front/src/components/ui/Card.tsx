import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverEffect = false,
  glow = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect ? 'glass-panel-hover' : ''
      } ${
        glow ? 'shadow-[0_0_25px_rgba(59,130,246,0.08)] border-blue-500/10' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
