import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rect',
  count = 1,
}) => {
  const styles = {
    text: 'h-4 w-full rounded-md',
    rect: 'h-12 w-full rounded-xl',
    circle: 'h-12 w-12 rounded-full',
  };

  const skeletonClass = `bg-slate-800/50 border border-slate-700/10 animate-pulse-slow ${styles[variant]} ${className}`;

  if (count > 1) {
    return (
      <div className="space-y-3 w-full">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className={skeletonClass} />
        ))}
      </div>
    );
  }

  return <div className={skeletonClass} />;
};
