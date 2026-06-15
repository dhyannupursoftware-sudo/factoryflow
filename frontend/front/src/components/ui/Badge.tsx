import React from 'react';

type BadgeColor = 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'gray';

interface BadgeProps {
  children: React.ReactNode;
  color?: BadgeColor;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, color = 'gray', className = '' }) => {
  const styles = {
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    yellow: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    red: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
    blue: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/25',
    gray: 'bg-slate-500/10 text-slate-400 border-slate-500/25',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[color]} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {children}
    </span>
  );
};
