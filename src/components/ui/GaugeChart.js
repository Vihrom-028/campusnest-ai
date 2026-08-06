import React from 'react';

export function GaugeChart({ score = 85, size = 160, strokeWidth = 14, subtitle = "Compatibility Match" }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorGradientClass = "url(#emerald-gradient)";
  let textClass = "text-emerald-600 dark:text-emerald-400";
  
  if (score >= 90) {
    colorGradientClass = "url(#emerald-gradient)";
    textClass = "text-emerald-500 dark:text-emerald-400";
  } else if (score >= 75) {
    colorGradientClass = "url(#teal-gradient)";
    textClass = "text-teal-500 dark:text-teal-400";
  } else {
    colorGradientClass = "url(#amber-gradient)";
    textClass = "text-amber-500 dark:text-amber-400";
  }

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id="emerald-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="teal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="amber-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
          fill="transparent"
        />

        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorGradientClass}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{
            transition: 'stroke-dashoffset 1s ease-in-out',
          }}
        />
      </svg>

      {/* Central Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-4xl font-extrabold tracking-tight ${textClass}`}>
          {score}%
        </span>
        <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
