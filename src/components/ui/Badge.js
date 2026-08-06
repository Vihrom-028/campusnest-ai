import React from 'react';
import { Sparkles, CheckCircle2, Info } from 'lucide-react';

export function Badge({ variant = 'default', children, className = '' }) {
  const variants = {
    ai: 'bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold shadow-sm',
    verified: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-medium',
    demo: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-medium',
    default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    accent: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full ${variants[variant]} ${className}`}
    >
      {variant === 'ai' && <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse-slow" />}
      {variant === 'verified' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
      {variant === 'demo' && <Info className="w-3 h-3 text-amber-500" />}
      {children}
    </span>
  );
}
