'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SUPPORTED_COLLEGES } from '@/lib/mockData';
import {
  User,
  Building,
  BookOpen,
  DollarSign,
  CheckCircle2,
  Sparkles,
  Save,
  Clock,
  Utensils,
  Smile,
  ShieldAlert,
  Globe,
  Tag,
} from 'lucide-react';

const INTEREST_OPTIONS = ['Coding', 'Gaming', 'AI Research', 'Cricket', 'Guitar', 'Fitness', 'UI/UX Design', 'Badminton', 'Anime', 'Photography'];
const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Marathi', 'Gujarati', 'Telugu'];

export default function ProfilePage() {
  const { studentProfile, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    college: 'YCCE',
    branch: 'Computer Technology',
    year: '3rd Year',
    budget: 5500,
    lifestyle_preferences: {
      sleep_schedule: 'Night Owl (1 AM - 8 AM)',
      cleanliness: 'Extremely Neat',
      food_preference: 'Vegetarian',
      social_level: 'Balanced',
    },
    interests: ['Coding', 'Gaming'],
    languages: ['English', 'Hindi', 'Marathi'],
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (studentProfile) {
      setFormData({
        name: studentProfile.name || '',
        college: studentProfile.college || 'YCCE',
        branch: studentProfile.branch || 'Computer Technology',
        year: studentProfile.year || '3rd Year',
        budget: studentProfile.budget || 5500,
        lifestyle_preferences: {
          sleep_schedule: studentProfile.lifestyle_preferences?.sleep_schedule || 'Night Owl (1 AM - 8 AM)',
          cleanliness: studentProfile.lifestyle_preferences?.cleanliness || 'Extremely Neat',
          food_preference: studentProfile.lifestyle_preferences?.food_preference || 'Vegetarian',
          social_level: studentProfile.lifestyle_preferences?.social_level || 'Balanced',
        },
        interests: studentProfile.interests || ['Coding', 'Gaming'],
        languages: studentProfile.languages || ['English', 'Hindi', 'Marathi'],
      });
    }
  }, [studentProfile]);

  const handleInterestToggle = (tag) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(tag);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== tag)
          : [...prev.interests, tag],
      };
    });
  };

  const handleLanguageToggle = (lang) => {
    setFormData((prev) => {
      const exists = prev.languages.includes(lang);
      return {
        ...prev,
        languages: exists
          ? prev.languages.filter((l) => l !== lang)
          : [...prev.languages, lang],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Student Profile & Housing Preferences
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage your personal information and RoomieFit AI matching parameters.
            </p>
          </div>
          {savedSuccess && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
              <span>Profile Saved Successfully</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Edit Form */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 space-y-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-500" />
                <span>Academic & Personal Details</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      College
                    </label>
                    <select
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    >
                      {SUPPORTED_COLLEGES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Branch
                    </label>
                    <input
                      type="text"
                      value={formData.branch}
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Year
                    </label>
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                    </select>
                  </div>
                </div>

                {/* Budget Slider */}
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Monthly Housing Budget Range
                    </label>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                      ₹{formData.budget.toLocaleString()} / mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2500"
                    max="12000"
                    step="500"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: parseInt(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>₹2,500</span>
                    <span>₹6,000</span>
                    <span>₹12,000+</span>
                  </div>
                </div>

                {/* Lifestyle Preferences */}
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Lifestyle & Habits
                  </h3>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      Sleep Schedule
                    </label>
                    <select
                      value={formData.lifestyle_preferences.sleep_schedule}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          lifestyle_preferences: {
                            ...formData.lifestyle_preferences,
                            sleep_schedule: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    >
                      <option value="Early Riser (10 PM - 6 AM)">Early Riser (10 PM - 6 AM)</option>
                      <option value="Night Owl (1 AM - 8 AM)">Night Owl (1 AM - 8 AM)</option>
                      <option value="Exam Late Night (2 AM - 9 AM)">Exam Late Night (2 AM - 9 AM)</option>
                      <option value="Irregular / Flexible">Irregular / Flexible</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-teal-500" />
                      Food Preference
                    </label>
                    <select
                      value={formData.lifestyle_preferences.food_preference}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          lifestyle_preferences: {
                            ...formData.lifestyle_preferences,
                            food_preference: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    >
                      <option value="Vegetarian">Pure Vegetarian</option>
                      <option value="Eggetarian">Eggetarian</option>
                      <option value="Non-Vegetarian">Non-Vegetarian</option>
                    </select>
                  </div>
                </div>

                {/* Interests Multi-Select Tags */}
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-cyan-500" />
                    Interests & Passions
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {INTEREST_OPTIONS.map((tag) => {
                      const selected = formData.interests.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleInterestToggle(tag)}
                          className={`px-2.5 py-1 text-xs rounded-xl transition-all ${
                            selected
                              ? 'bg-emerald-500 text-white font-semibold shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Languages Multi-Select Tags */}
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    Languages Spoken
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGE_OPTIONS.map((lang) => {
                      const selected = formData.languages.includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => handleLanguageToggle(lang)}
                          className={`px-2.5 py-1 text-xs rounded-xl transition-all ${
                            selected
                              ? 'bg-teal-500 text-white font-semibold shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button type="submit" isLoading={loading} className="w-full mt-4" size="md">
                  <Save className="w-4 h-4" />
                  Save Profile Changes
                </Button>
              </form>
            </Card>
          </div>

          {/* Read-Only Live Summary Card Preview */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              RoomieFit AI Public Card Preview
            </h2>

            <Card className="p-6 space-y-5 border-emerald-500/30 dark:border-emerald-500/30">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white font-bold text-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  {formData.name.charAt(0) || 'S'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      {formData.name || 'Student Name'}
                    </h3>
                    <Badge variant="verified">Verified</Badge>
                  </div>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {formData.college} • {formData.branch} ({formData.year})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Monthly Budget</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{formData.budget.toLocaleString()} / mo
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Sleep Timing</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                    {formData.lifestyle_preferences.sleep_schedule?.split('(')[0]}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Interests</span>
                <div className="flex flex-wrap gap-1.5">
                  {formData.interests.map((i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 text-xs rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Languages</span>
                <div className="flex flex-wrap gap-1.5">
                  {formData.languages.map((l) => (
                    <span
                      key={l}
                      className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
