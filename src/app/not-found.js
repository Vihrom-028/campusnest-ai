import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Sparkles, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 sm:p-6 text-center">
      <div className="max-w-md space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
          <Sparkles className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            404 — Page Not Found
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campus Nest Lost in Space
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            The student housing page or roommate match report you are looking for doesn't exist or has moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/">
            <Button variant="primary" size="md">
              <Home className="w-4 h-4" />
              Return Home
            </Button>
          </Link>
          <Link href="/discover">
            <Button variant="outline" size="md">
              <Search className="w-4 h-4" />
              Explore Housing
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
