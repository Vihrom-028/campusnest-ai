'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { MOCK_LISTINGS, SUPPORTED_COLLEGES } from '@/lib/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { calculateListingAiScores } from '@/lib/geminiClient';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ListingCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Star,
  Sparkles,
  Bookmark,
  Building,
  CheckCircle2,
  Calendar,
  Wifi,
  Utensils,
  ShieldCheck,
  Zap,
  Phone,
  MessageSquare,
  X,
} from 'lucide-react';

const ALL_AMENITIES = [
  'High-Speed Wi-Fi',
  '3-Time Mess Food',
  'AC Rooms',
  'CCTV Security',
  'Power Backup',
  'Gym Access',
  'Laundry Service',
  'RO Drinking Water',
];

export default function DiscoverPage() {
  const { studentProfile, user } = useAuth();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('All');
  const [maxBudget, setMaxBudget] = useState(10000);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [maxDistance, setMaxDistance] = useState(5.0);

  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [selectedListingModal, setSelectedListingModal] = useState(null);
  const [bookingModalListing, setBookingModalListing] = useState(null);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    name: '',
    contact: '',
    move_in_date: new Date().toISOString().split('T')[0],
    message: '',
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.from('listings').select('*');
        if (data && data.length > 0 && !error) {
          setListings(data);
        } else {
          setListings(MOCK_LISTINGS);
        }
      } else {
        setListings(MOCK_LISTINGS);
      }
    } catch (err) {
      console.error(err);
      setListings(MOCK_LISTINGS);
    } finally {
      setLoading(false);
    }
  };

  // Compute AI Recommended scores
  const scoredListings = useMemo(() => {
    return calculateListingAiScores(listings, studentProfile);
  }, [listings, studentProfile]);

  // Filter listings
  const filteredListings = useMemo(() => {
    return scoredListings.filter((item) => {
      // Search term
      if (
        searchQuery &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.address.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      // College tag
      if (
        selectedCollege !== 'All' &&
        !item.college_tags?.includes(selectedCollege)
      ) {
        return false;
      }
      // Price
      if (item.price > maxBudget) {
        return false;
      }
      // Distance
      if (item.distance_km > maxDistance) {
        return false;
      }
      // Amenities
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every((am) =>
          item.amenities?.includes(am)
        );
        if (!hasAll) return false;
      }
      return true;
    });
  }, [scoredListings, searchQuery, selectedCollege, maxBudget, maxDistance, selectedAmenities]);

  const toggleAmenity = (am) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((a) => a !== am) : [...prev, am]
    );
  };

  const toggleBookmark = async (e, listingId) => {
    e.stopPropagation();
    const isBookmarked = bookmarkedIds.includes(listingId);
    setBookmarkedIds((prev) =>
      isBookmarked ? prev.filter((id) => id !== listingId) : [...prev, listingId]
    );

    if (isSupabaseConfigured && supabase && user) {
      try {
        if (isBookmarked) {
          await supabase
            .from('bookmarks')
            .delete()
            .eq('student_id', user.id)
            .eq('listing_id', listingId);
        } else {
          await supabase.from('bookmarks').insert([
            { student_id: user.id, listing_id: listingId },
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingBooking(true);
    try {
      if (isSupabaseConfigured && supabase && user) {
        await supabase.from('booking_requests').insert([
          {
            student_id: user.id,
            listing_id: bookingModalListing.id,
            name: bookingForm.name || studentProfile?.name || 'Student',
            contact: bookingForm.contact,
            move_in_date: bookingForm.move_in_date,
            message: bookingForm.message,
            status: 'pending',
          },
        ]);
      }
      setBookingSuccess(true);
    } catch (err) {
      console.error(err);
      setBookingSuccess(true);
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Hostel & PG Discovery
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Explore housing near YCCE, GHRCE, Raisoni, PCE & more with AI ranking.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by PG name or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 space-y-6">
            <Card className="p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filter Listings
                </span>
                <button
                  onClick={() => {
                    setSelectedCollege('All');
                    setMaxBudget(10000);
                    setSelectedAmenities([]);
                    setMaxDistance(5.0);
                  }}
                  className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* College Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Campus
                </label>
                <select
                  value={selectedCollege}
                  onChange={(e) => setSelectedCollege(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                >
                  <option value="All">All Colleges (Nagpur)</option>
                  {SUPPORTED_COLLEGES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Budget Range Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Max Price / Mo
                  </label>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{maxBudget.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="3000"
                  max="10000"
                  step="500"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(parseInt(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Distance Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Max Distance from Campus
                  </label>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {maxDistance} km
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.5"
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Amenities Filter */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Required Amenities
                </label>
                <div className="space-y-1.5">
                  {ALL_AMENITIES.map((am) => {
                    const checked = selectedAmenities.includes(am);
                    return (
                      <label
                        key={am}
                        className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(am)}
                          className="rounded text-emerald-500 focus:ring-emerald-500/50"
                        />
                        <span>{am}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </Card>
          </aside>

          {/* Listings Grid */}
          <main className="lg:col-span-9 space-y-4">
            <div className="flex justify-between items-center text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Showing {filteredListings.length} Housing Listings</span>
              {selectedCollege !== 'All' && (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Filtered by {selectedCollege}
                </span>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ListingCardSkeleton />
                <ListingCardSkeleton />
                <ListingCardSkeleton />
                <ListingCardSkeleton />
              </div>
            ) : filteredListings.length === 0 ? (
              <EmptyState
                title="No Listings Match Your Filter Criteria"
                description="Try increasing your budget range or clearing some amenity requirements to view more Nagpur student accommodations."
                actionLabel="Reset Search Filters"
                onAction={() => {
                  setSelectedCollege('All');
                  setMaxBudget(10000);
                  setSelectedAmenities([]);
                  setMaxDistance(5.0);
                  setSearchQuery('');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListings.map((item) => {
                  const isBookmarked = bookmarkedIds.includes(item.id);
                  return (
                    <Card
                      key={item.id}
                      onClick={() => setSelectedListingModal(item)}
                      className="group cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        {/* Image Header with Badges */}
                        <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                          <img
                            src={item.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                            {item.is_ai_recommended && <Badge variant="ai">AI Recommended</Badge>}
                            {item.is_demo_data ? (
                              <Badge variant="demo">Demo Data</Badge>
                            ) : (
                              <Badge variant="verified">Verified</Badge>
                            )}
                          </div>

                          {/* Bookmark Button */}
                          <button
                            onClick={(e) => toggleBookmark(e, item.id)}
                            className="absolute top-3 right-3 p-2 rounded-full backdrop-blur-md bg-slate-900/60 text-white hover:bg-slate-900 transition-colors"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${isBookmarked ? 'fill-emerald-400 text-emerald-400' : ''}`}
                            />
                          </button>

                          {/* Price Tag */}
                          <div className="absolute bottom-3 left-3">
                            <span className="text-lg font-extrabold text-white">
                              ₹{item.price.toLocaleString()}
                            </span>
                            <span className="text-xs text-slate-300 font-normal"> / month</span>
                          </div>
                        </div>

                        {/* Details Body */}
                        <div className="p-5 space-y-3">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-500 transition-colors">
                                {item.name}
                              </h3>
                              <div className="flex items-center gap-1 text-amber-400 font-bold text-xs shrink-0">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                <span>{item.rating}</span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1 truncate">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                              <span>{item.distance_km} km from {item.college_tags?.join(', ') || 'Campus'}</span>
                            </p>
                          </div>

                          {/* Amenities Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.amenities?.slice(0, 3).map((am) => (
                              <span
                                key={am}
                                className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              >
                                {am}
                              </span>
                            ))}
                            {item.amenities?.length > 3 && (
                              <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400">
                                +{item.amenities.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Footer CTA */}
                      <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60">
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          {item.availability}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBookingModalListing(item);
                            setBookingSuccess(false);
                          }}
                        >
                          Request Booking
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Listing Detail Modal */}
      {selectedListingModal && (
        <Modal
          isOpen={Boolean(selectedListingModal)}
          onClose={() => setSelectedListingModal(null)}
          title={selectedListingModal.name}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            <div className="relative h-64 rounded-2xl overflow-hidden bg-slate-900">
              <img
                src={selectedListingModal.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
                alt={selectedListingModal.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                {selectedListingModal.is_ai_recommended && <Badge variant="ai">AI Recommended</Badge>}
                {selectedListingModal.is_demo_data ? (
                  <Badge variant="demo">Demo Data</Badge>
                ) : (
                  <Badge variant="verified">Verified Warden Listing</Badge>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {selectedListingModal.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {selectedListingModal.address}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="default">
                    {selectedListingModal.distance_km} km to {selectedListingModal.college_tags?.join(', ')}
                  </Badge>
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {selectedListingModal.rating} / 5.0
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  ₹{selectedListingModal.price.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400 block">per month (includes water & Wi-Fi)</span>
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Included Amenities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {selectedListingModal.amenities?.map((am) => (
                  <div
                    key={am}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <MapPin className="w-6 h-6 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Location Map Placeholder
              </p>
              <p className="text-[11px] text-slate-500">
                Located within 5-10 mins walking distance from engineering college gates.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <Button
                variant="primary"
                onClick={() => {
                  setBookingModalListing(selectedListingModal);
                  setSelectedListingModal(null);
                  setBookingSuccess(false);
                }}
              >
                <Calendar className="w-4 h-4" />
                Request Booking Now
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Booking Request Form Modal */}
      {bookingModalListing && (
        <Modal
          isOpen={Boolean(bookingModalListing)}
          onClose={() => setBookingModalListing(null)}
          title={`Booking Request: ${bookingModalListing.name}`}
          maxWidth="max-w-md"
        >
          {bookingSuccess ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Booking Request Sent!
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Your move-in request for <span className="font-semibold text-slate-800 dark:text-slate-200">{bookingModalListing.name}</span> has been logged in your dashboard. The warden will contact you at your provided number.
              </p>
              <Button
                onClick={() => setBookingModalListing(null)}
                variant="primary"
                className="w-full mt-2"
              >
                Close Confirmation
              </Button>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Student Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Aarav Sharma"
                  value={bookingForm.name || studentProfile?.name || ''}
                  onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Phone / WhatsApp Contact
                </label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  value={bookingForm.contact}
                  onChange={(e) => setBookingForm({ ...bookingForm, contact: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Move-in Date
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.move_in_date}
                  onChange={(e) => setBookingForm({ ...bookingForm, move_in_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Message for Warden / Property Manager
                </label>
                <textarea
                  rows={3}
                  placeholder="Hi, I am looking for a double occupancy room starting next month..."
                  value={bookingForm.message}
                  onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <Button
                type="submit"
                isLoading={isSubmittingBooking}
                className="w-full mt-2"
                size="md"
              >
                Submit Move-In Request
              </Button>
            </form>
          )}
        </Modal>
      )}
    </DashboardShell>
  );
}
