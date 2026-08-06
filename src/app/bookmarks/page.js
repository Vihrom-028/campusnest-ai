'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { MOCK_LISTINGS, MOCK_STUDENTS } from '@/lib/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Bookmark, MapPin, Star, Sparkles, Trash2, ArrowRight } from 'lucide-react';

export default function BookmarksPage() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'roommates'
  const [savedListings, setSavedListings] = useState([]);
  const [savedRoommates, setSavedRoommates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase && user) {
        const { data, error } = await supabase
          .from('bookmarks')
          .select('*, listings(*)')
          .eq('student_id', user.id);

        if (data && data.length > 0 && !error) {
          const list = data.map((b) => b.listings).filter(Boolean);
          setSavedListings(list);
          setSavedRoommates(MOCK_STUDENTS.slice(0, 1));
          setLoading(false);
          return;
        }
      }
      setSavedListings(MOCK_LISTINGS.slice(0, 2));
      setSavedRoommates(MOCK_STUDENTS.slice(0, 1));
    } catch (err) {
      console.error(err);
      setSavedListings(MOCK_LISTINGS.slice(0, 2));
      setSavedRoommates(MOCK_STUDENTS.slice(0, 1));
    } finally {
      setLoading(false);
    }
  };

  const removeListingBookmark = async (id) => {
    setSavedListings((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured && supabase && user) {
      await supabase
        .from('bookmarks')
        .delete()
        .eq('student_id', user.id)
        .eq('listing_id', id);
    }
  };

  const removeRoommateBookmark = (id) => {
    setSavedRoommates((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Saved Bookmarks
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage your saved PGs, hostels, and potential RoomieFit AI matches.
            </p>
          </div>

          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('listings')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'listings'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Saved Hostels ({savedListings.length})
            </button>
            <button
              onClick={() => setActiveTab('roommates')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'roommates'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Saved Roommates ({savedRoommates.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'listings' ? (
          savedListings.length === 0 ? (
            <EmptyState
              icon="bookmark"
              title="No Saved Housing Bookmarks"
              description="You haven't bookmarked any PGs or hostels yet. Browse discovery listings near your engineering campus and save your favourites."
              actionLabel="Explore Discovery"
              onAction={() => (window.location.href = '/discover')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedListings.map((item) => (
                <Card key={item.id} className="p-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900">
                      <img
                        src={item.images?.[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        {item.is_ai_recommended && <Badge variant="ai">AI Recommended</Badge>}
                        {item.is_demo_data && <Badge variant="demo">Demo Data</Badge>}
                      </div>
                      <button
                        onClick={() => removeListingBookmark(item.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">
                          {item.name}
                        </h3>
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          ₹{item.price.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.distance_km} km to {item.college_tags?.join(', ')}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                    <span className="text-xs text-slate-500">{item.availability}</span>
                    <Link href={`/discover`}>
                      <Button size="sm" variant="outline">
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : savedRoommates.length === 0 ? (
          <EmptyState
            icon="sparkles"
            title="No Saved Roommate Profiles"
            description="Take the RoomieFit AI questionnaire to generate compatible matches and save your top candidates."
            actionLabel="Start RoomieFit Quiz"
            onAction={() => (window.location.href = '/roomiefit/quiz')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedRoommates.map((cand) => (
              <Card key={cand.id} className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500/30">
                      <img src={cand.avatar} alt={cand.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">
                        {cand.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {cand.college} • {cand.branch} ({cand.year})
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeRoommateBookmark(cand.id)}
                    className="p-1.5 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60 text-xs space-y-1">
                  <span className="text-slate-400 block text-[10px]">Lifestyle Highlights</span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    {cand.lifestyle_preferences?.sleep_schedule} • {cand.lifestyle_preferences?.food_preference}
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <Link href="/roomiefit">
                    <Button size="sm" variant="primary">
                      <Sparkles className="w-3.5 h-3.5" />
                      View AI Compatibility Report
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
