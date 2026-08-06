'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Calendar, Clock, CheckCircle2, Building, Phone, ArrowRight } from 'lucide-react';

export default function BookingRequestsPage() {
  const { user, studentProfile } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase && user) {
        const { data, error } = await supabase
          .from('booking_requests')
          .select('*, listings(name)')
          .eq('student_id', user.id)
          .order('created_at', { ascending: false });

        if (data && data.length > 0 && !error) {
          setRequests(
            data.map((r) => ({
              ...r,
              listing_name: r.listings?.name || 'Nagpur PG Accommodations',
            }))
          );
          setLoading(false);
          return;
        }
      }
      // Demo fallback if no real requests exist yet
      setRequests([
        {
          id: 'req_101',
          listing_name: 'Greenview Student Residency (YCCE)',
          name: studentProfile?.name || 'Aarav Sharma',
          contact: '+91 98765 43210',
          move_in_date: '2026-08-15',
          message: 'Looking for a double occupancy AC room starting mid-August.',
          status: 'pending',
          created_at: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return <Badge variant="verified">Accepted by Warden</Badge>;
      case 'rejected':
        return <span className="px-2.5 py-1 text-xs rounded-full bg-rose-500/10 text-rose-500 font-medium">Declined</span>;
      default:
        return <Badge variant="demo">Pending Warden Review</Badge>;
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Booking Request Tracker
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track move-in requests sent to PG owners & wardens in Nagpur. Zero booking fees.
            </p>
          </div>

          <Link href="/discover">
            <Button size="sm" variant="primary">
              <Building className="w-4 h-4" />
              New Housing Request
            </Button>
          </Link>
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No Move-in Requests Found"
            description="You haven't submitted any booking requests yet. Discover housing near your campus and request direct contact from wardens."
            actionLabel="Discover Housing"
            onAction={() => (window.location.href = '/discover')}
          />
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <Card key={req.id} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Request ID #{req.id.slice(0, 8)}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {req.listing_name}
                    </h3>
                  </div>
                  {getStatusBadge(req.status)}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Contact Provided</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-500" />
                      {req.contact}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px]">Target Move-In Date</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-teal-500" />
                      {req.move_in_date}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px]">Date Submitted</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(req.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {req.message && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                      Note to Warden:
                    </span>
                    "{req.message}"
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
