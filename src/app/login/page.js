'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Sparkles, User, Mail, Lock, AlertCircle, ArrowRight, Zap } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || name.trim().length < 2) {
      setError('Please enter your Name (minimum 2 characters).');
      return;
    }
    if (!password || password.length < 3) {
      setError('Please enter a Password (minimum 3 characters).');
      return;
    }

    setLoading(true);

    try {
      await signIn({ name, password });
      router.push('/discover');
    } catch (err) {
      setError(err.message || 'Error logging into account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 sm:p-6 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 mb-2">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            One-Step Student Login
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter your Name & Password to log in or instantly start your CampusNest AI profile.
          </p>
        </div>

        {/* Card */}
        <Card className="p-6 md:p-8 space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Your Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Mohit Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            <Button type="submit" isLoading={loading} className="w-full" size="md">
              Log In / Enter CampusNest
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            <span className="bg-white dark:bg-slate-900 px-3 text-[11px] uppercase tracking-wider font-semibold text-slate-400 absolute">
              1-Click Instant Login Roles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                setError('');
                setLoading(true);
                await signIn({ email: 'aarav.sharma@ycce.edu', password: 'demo' });
                router.push('/discover');
              }}
              isLoading={loading}
              className="text-xs font-semibold py-2"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-500" />
              Aarav Sharma (YCCE)
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                setError('');
                setLoading(true);
                await signIn({ email: 'rohan.deshmukh@ghrce.edu', password: 'demo' });
                router.push('/discover');
              }}
              isLoading={loading}
              className="text-xs font-semibold py-2"
            >
              <Zap className="w-3.5 h-3.5 text-teal-500" />
              Rohan Deshmukh (GHRCE)
            </Button>
          </div>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            Don't have an account yet?{' '}
            <Link href="/signup" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              Create Student Account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
