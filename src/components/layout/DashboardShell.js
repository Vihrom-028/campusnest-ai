'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  Users,
  Search,
  Bookmark,
  Calendar,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, studentProfile, loading, isDemoUser } = useAuth();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3 text-emerald-500">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Loading student session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const sidebarLinks = [
    { href: '/discover', label: 'Explore Housing', icon: Search, badge: 'Real-time' },
    { href: '/roomiefit', label: 'RoomieFit AI', icon: Users, badge: 'AI Engine' },
    { href: '/profile', label: 'Student Profile', icon: User },
    { href: '/bookmarks', label: 'Saved Bookmarks', icon: Bookmark },
    { href: '/requests', label: 'Booking Status', icon: Calendar },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-4rem)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Student Status Card */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-emerald-500/20">
                {studentProfile?.name?.charAt(0) || 'S'}
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                  {studentProfile?.name || 'Aarav Sharma'}
                </h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                  {studentProfile?.college || 'YCCE Nagpur'}
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{studentProfile?.branch || 'Computer Tech'}</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {studentProfile?.year || '3rd Year'}
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-sm">
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Student Workspace
            </p>
            <nav className="space-y-1">
              {sidebarLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`} />
                      <span>{link.label}</span>
                    </div>
                    {link.badge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
