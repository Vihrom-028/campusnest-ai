import React from 'react';
import { SearchX, BookmarkX, CalendarX, Sparkles } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  title = 'No results found',
  description = 'Try adjusting your search filters or browse other engineering college locations.',
  icon = 'search',
  actionLabel,
  onAction,
  className = '',
}) {
  const renderIcon = () => {
    switch (icon) {
      case 'bookmark':
        return <BookmarkX className="w-12 h-12 text-slate-400 dark:text-slate-500" />;
      case 'calendar':
        return <CalendarX className="w-12 h-12 text-slate-400 dark:text-slate-500" />;
      case 'sparkles':
        return <Sparkles className="w-12 h-12 text-emerald-500" />;
      default:
        return <SearchX className="w-12 h-12 text-slate-400 dark:text-slate-500" />;
    }
  };

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 ${className}`}
    >
      <div className="p-4 mb-4 rounded-full bg-slate-100 dark:bg-slate-800/80 shadow-inner">
        {renderIcon()}
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
