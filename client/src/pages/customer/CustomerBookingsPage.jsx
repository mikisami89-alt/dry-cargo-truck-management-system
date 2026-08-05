import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Truck, MapPin, Calendar, CheckCircle2, AlertCircle, Search, Star, Clock, Activity, Loader2 } from "lucide-react";

import { getMyBookings, rateDriverForBooking } from "@/services/booking.service";
import { CustomerNavbar } from "@/components/layout/CustomerNavbar";
import { useRealtimeEvents, REALTIME_EVENTS } from "@/context/RealtimeProvider";

const STATUS_STEPS = ["pending", "accepted", "in-transit", "completed"];

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value === "in-progress") return "in-transit";
  return value;
}

function toStatusLabel(status) {
  const normalized = normalizeStatus(status);
  if (normalized === "in-transit") return "In Transit";
  if (!normalized) return "Unknown";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatDate(dateValue) {
  if (!dateValue) return "Not specified";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.valueOf())) return "Not specified";
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(dateValue) {
  if (!dateValue) return "Not specified";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.valueOf())) return "Not specified";
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

function getStatusStepState(step, currentStatus) {
  const currentIndex = STATUS_STEPS.indexOf(normalizeStatus(currentStatus));
  const stepIndex = STATUS_STEPS.indexOf(step);
  if (currentIndex === -1 || stepIndex === -1) return "upcoming";
  if (stepIndex < currentIndex) return "done";
  if (stepIndex === currentIndex) return "active";
  return "upcoming";
}

export function CustomerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadBookings();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadBookings]);

  // Real-time updates for customer bookings
  useRealtimeEvents({
    [REALTIME_EVENTS.BOOKING_ACCEPTED]: (data) => {
      console.log('[CustomerBookings] Booking accepted:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
        setMessage("Your booking has been accepted!");
      }
    },
    [REALTIME_EVENTS.BOOKING_REJECTED]: (data) => {
      console.log('[CustomerBookings] Booking rejected:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
      }
    },
    [REALTIME_EVENTS.BOOKING_STATUS_CHANGED]: (data) => {
      console.log('[CustomerBookings] Booking status changed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
      }
    },
    [REALTIME_EVENTS.LOADING_CONFIRMED]: (data) => {
      console.log('[CustomerBookings] Loading confirmed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
        setMessage("Your cargo loading has been confirmed!");
      }
    },
    [REALTIME_EVENTS.UNLOADING_CONFIRMED]: (data) => {
      console.log('[CustomerBookings] Unloading confirmed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
        setMessage("Your delivery has been completed!");
      }
    },
  }, []);

  const completedCount = useMemo(
    () => bookings.filter((booking) => normalizeStatus(booking.status) === "completed").length,
    [bookings]
  );

  function openRatingModal(booking) {
    setSelectedBooking(booking);
    setRatingValue(booking?.customerRating?.score || 0);
    setReviewText(booking?.customerRating?.review || "");
    setRatingError("");
    setRatingModalOpen(true);
  }

  function closeRatingModal() {
    setRatingModalOpen(false);
    setSelectedBooking(null);
    setRatingValue(0);
    setReviewText("");
    setRatingError("");
    setRatingSubmitting(false);
  }

  async function submitRating(event) {
    event.preventDefault();
    if (!selectedBooking?._id) return;
    if (ratingValue < 1 || ratingValue > 5) {
      setRatingError("Please select a star rating from 1 to 5.");
      return;
    }

    setRatingSubmitting(true);
    setRatingError("");
    setMessage("");
    try {
      await rateDriverForBooking({
        bookingId: selectedBooking._id,
        rating: ratingValue,
        review: reviewText.trim(),
      });
      setMessage("Thank you! Driver rating submitted successfully.");
      closeRatingModal();
      await loadBookings();
    } catch (err) {
      setRatingError(err.message || "Failed to submit rating");
      setRatingSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#081220] text-gray-900 dark:text-gray-100 selection:bg-[#1E40AF]/30 transition-colors duration-300">
      <CustomerNavbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-20 md:pb-28 border-b border-gray-200 dark:border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-[#1E40AF]/10 dark:via-[#081220] dark:to-[#14B8A6]/5 transition-colors duration-300" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1E40AF]/10 border border-[#1E40AF]/20 text-[#1E40AF] dark:text-blue-400 text-xs font-bold tracking-wide uppercase mb-4 shadow-[0_0_15px_rgba(30,64,175,0.1)]">
              <Package className="w-4 h-4" /> Logistics History
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl mb-4">
              My Bookings
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
              Track your active shipments in real-time, review past deliveries, and rate drivers after successful completions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative z-10 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-xl bg-blue-100 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-400/20">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Total Bookings</p>
                <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{bookings.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-xl bg-emerald-100 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-400/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Completed Deliveries</p>
                <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{completedCount}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MESSAGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <AnimatePresence>
          {message && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-4 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl flex gap-3 items-start mb-6">
              <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400 mt-0.5 shrink-0" />
              <p className="font-medium text-green-800 dark:text-green-300">{message}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* BOOKINGS LIST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 dark:text-gray-400">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-[#1E40AF]" />
            <p className="text-lg font-medium">Loading your logistics history...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-3xl p-10 text-center flex flex-col items-center justify-center">
            <AlertCircle className="w-12 h-12 text-red-500 dark:text-red-400 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Failed to Load Bookings</h3>
            <p className="text-red-600 dark:text-red-300">{error}</p>
          </div>
        ) : bookings.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/5 rounded-3xl p-16 text-center flex flex-col items-center justify-center h-full min-h-[400px] shadow-sm">
            <div className="w-24 h-24 bg-[#1E40AF]/5 rounded-full flex items-center justify-center mb-6 border border-[#1E40AF]/10">
              <Search className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No Bookings Yet</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">You haven't made any reservations yet. Head over to the Marketplace to find and book a truck.</p>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            {bookings.map((booking) => {
              const normalizedStatus = normalizeStatus(booking.status);
              const canRate = normalizedStatus === "completed" && !booking?.customerRating?.score;
              const isCompleted = normalizedStatus === "completed";

              return (
                <motion.article
                  key={booking._id}
                  variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                  className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-shadow flex flex-col relative group"
                >
                  {/* Header */}
                  <div className={`p-5 flex justify-between items-center border-b border-gray-100 dark:border-white/5 ${isCompleted ? 'bg-gray-50 dark:bg-[#081220]' : 'bg-gradient-to-r from-blue-50 to-white dark:from-[#1E40AF]/10 dark:to-transparent'}`}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-white dark:bg-white/5 shadow-sm border border-gray-100 dark:border-white/10">
                        <Truck className="w-5 h-5 text-[#1E40AF] dark:text-blue-400" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{booking?.truck?.truckNumber || "Unknown Truck"}</h3>
                    </div>
                    <div className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm flex items-center gap-1.5
                            ${normalizedStatus === 'completed' ? 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-white/5 dark:text-gray-400 dark:border-white/10' :
                        normalizedStatus === 'in-transit' ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-[#1E40AF]/20 dark:text-blue-400 dark:border-[#1E40AF]/30' :
                          normalizedStatus === 'accepted' ? 'bg-teal-100 text-teal-700 border-teal-200 dark:bg-[#14B8A6]/20 dark:text-[#14B8A6] dark:border-[#14B8A6]/30' :
                            'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20'}`}
                    >
                      {normalizedStatus !== 'completed' && <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></div>}
                      {toStatusLabel(booking.status)}
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 flex-1">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"><Package className="w-3.5 h-3.5" /> Cargo</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{booking.cargoDetails || "Not specified"}</p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"><Clock className="w-3.5 h-3.5" /> Scheduled</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDateTime(booking.reservationDateTime)}</p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"><MapPin className="w-3.5 h-3.5 text-red-400" /> Pickup</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{booking.pickupLocation}</p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5"><MapPin className="w-3.5 h-3.5 text-green-400" /> Destination</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{booking.destination}</p>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  <div className="px-6 pb-6 pt-2">
                    <div className="relative flex justify-between items-center">
                      {/* Background Line */}
                      <div className="absolute left-4 right-4 top-1/2 h-0.5 bg-gray-200 dark:bg-white/10 -translate-y-1/2 z-0"></div>

                      {STATUS_STEPS.map((step, idx) => {
                        const state = getStatusStepState(step, booking.status);
                        const isActive = state === "active";
                        const isDone = state === "done";

                        return (
                          <div key={step} className="relative z-10 flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300
                                      ${isDone ? 'bg-[#14B8A6] border-[#14B8A6] text-white shadow-[0_0_10px_rgba(20,184,166,0.3)]' :
                                isActive ? 'bg-[#1E40AF] border-[#1E40AF] text-white shadow-[0_0_15px_rgba(30,64,175,0.5)] ring-4 ring-[#1E40AF]/20 dark:ring-[#1E40AF]/40' :
                                  'bg-white dark:bg-[#081220] border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-600'}`}
                            >
                              {isDone ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                            </div>
                            <span className={`absolute top-10 text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors
                                      ${isActive ? 'text-[#1E40AF] dark:text-blue-400' : isDone ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'}`}
                            >
                              {toStatusLabel(step)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Footer / Actions */}
                  <div className="mt-6 p-5 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#081220]/50 flex items-center justify-between">
                    {canRate ? (
                      <div className="w-full">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Delivery completed successfully.</p>
                        <button
                          type="button"
                          className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#14B8A6] to-teal-600 shadow-md hover:shadow-lg dark:hover:shadow-[0_0_15px_rgba(20,184,166,0.4)] transition-all flex items-center justify-center gap-2"
                          onClick={() => openRatingModal(booking)}
                        >
                          <Star className="w-4 h-4 fill-white" /> Rate Driver
                        </button>
                      </div>
                    ) : booking?.customerRating?.score ? (
                      <div className="w-full flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider mb-1">Your Rating</p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star key={star} className={`w-4 h-4 ${star <= booking.customerRating.score ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700'}`} />
                            ))}
                            <span className="ml-2 text-sm font-bold text-gray-900 dark:text-white">{booking.customerRating.score}/5</span>
                          </div>
                        </div>
                        {booking.customerRating.review && (
                          <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-lg">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Review Sent</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Driver rating unlocks after completion.</p>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* RATING MODAL */}
      <AnimatePresence>
        {ratingModalOpen && selectedBooking && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-gray-900/40 dark:bg-[#081220]/80 backdrop-blur-sm" onClick={closeRatingModal} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-white/5 flex flex-col items-center text-center bg-gray-50 dark:bg-white/[0.02]">
                <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-500/10 rounded-full flex items-center justify-center mb-4 border border-yellow-200 dark:border-yellow-500/20">
                  <Star className="w-8 h-8 fill-yellow-500 text-yellow-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Rate your Experience</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Truck {selectedBooking?.truck?.truckNumber || "Unknown"}</p>
              </div>

              <div className="p-6">
                <form id="rating-form" onSubmit={submitRating} className="space-y-6">

                  {/* Star Selection */}
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingValue(star)}
                        className={`p-2 transition-transform hover:scale-110 focus:outline-none`}
                      >
                        <Star className={`w-10 h-10 transition-colors ${star <= ratingValue ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-gray-300 dark:text-gray-600 hover:text-yellow-200 dark:hover:text-yellow-600/50"}`} />
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Review Comment <span className="font-normal text-gray-400">(Optional)</span></label>
                    <textarea
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                      maxLength={1000}
                      placeholder="Share your experience with this delivery..."
                      rows={4}
                      className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl p-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all resize-none"
                    />
                  </div>

                  {ratingError && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex gap-3 items-start">
                      <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700 dark:text-red-300">{ratingError}</p>
                    </motion.div>
                  )}
                </form>
              </div>

              <div className="p-6 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#081220]/50 grid grid-cols-2 gap-4">
                <button type="button" className="py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-white bg-white dark:bg-white/5 border border-gray-200 dark:border-transparent hover:bg-gray-100 dark:hover:bg-white/10 transition-colors" onClick={closeRatingModal}>
                  Cancel
                </button>
                <button
                  form="rating-form"
                  type="submit"
                  className="py-3 rounded-xl text-sm font-bold text-gray-900 bg-yellow-400 hover:bg-yellow-500 shadow-md hover:shadow-lg hover:shadow-yellow-400/20 transition-all disabled:opacity-50 flex items-center justify-center"
                  disabled={ratingSubmitting}
                >
                  {ratingSubmitting ? "Submitting..." : "Submit Rating"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
