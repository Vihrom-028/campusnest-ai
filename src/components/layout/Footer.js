import React from 'react';
import Link from 'next/link';
import { Sparkles, MapPin, Heart } from 'lucide-react';
import { SUPPORTED_COLLEGES } from '@/lib/mockData';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-[#050810] pt-12 pb-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">
                CampusNest AI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The AI Powered Student Housing Platform. Matching verified PGs, hostels, and compatible engineering roommates across Nagpur.
            </p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>Expanding to 10+ Engineering Hub Cities</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Platform Features
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/roomiefit" className="hover:text-emerald-500 transition-colors">
                  RoomieFit AI Questionnaire
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-emerald-500 transition-colors">
                  Hostel & PG Discovery
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="hover:text-emerald-500 transition-colors">
                  Saved Properties
                </Link>
              </li>
              <li>
                <Link href="/requests" className="hover:text-emerald-500 transition-colors">
                  Booking Request Tracker
                </Link>
              </li>
            </ul>
          </div>

          {/* Supported Colleges */}
          <div className="space-y-3 md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Supported Nagpur Colleges
            </h4>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_COLLEGES.map((college) => (
                <span
                  key={college}
                  className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60"
                >
                  {college}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} CampusNest AI Inc. Hackathon MVP.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Engineering Students
          </p>
        </div>
      </div>
    </footer>
  );
}
