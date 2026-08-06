import React from 'react';

export function Card({
  children,
  className = '',
  glass = true,
  hoverable = true,
  ...props
}) {
  const glassStyles = glass
    ? 'backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 shadow-sm'
    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800';

  const hoverStyles = hoverable
    ? 'hover:shadow-md hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-all duration-200'
    : '';

  return (
    <div className={`rounded-2xl overflow-hidden ${glassStyles} ${hoverStyles} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`p-5 pb-3 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = '' }) {
  return <div className={`p-5 pt-0 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`p-5 pt-3 border-t border-slate-100 dark:border-slate-800/60 ${className}`}>{children}</div>;
}
