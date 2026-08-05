import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck, Package, Star, CheckCircle2, Clock, MapPin, Radio,
  Activity, TrendingUp, Shield, Navigation, Loader2, AlertCircle,
  ChevronRight, Wifi, MessageSquare, User, Lock,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { DriverNavbar } from "@/components/layout/DriverNavbar";
import {
  confirmLoading, confirmUnloading, getDriverBookings, getDriverReviews,
} from "@/services/driver.service";
import { useRealtimeEvents, REALTIME_EVENTS } from "@/context/RealtimeProvider";

/* ─── helpers ─────────────────────────────────────────────────────────────── */
function formatDate(v) {
  if (!v) return "N/A";
  const d = new Date(v);
  return Number.isNaN(d.valueOf()) ? "N/A" : d.toLocaleString();
}

function getStage(booking) {
  if (booking?.unloadingConfirmed || booking?.status === "completed")
    return { label: "Delivered", key: "delivered" };
  if (booking?.loadingConfirmed || booking?.status === "in-progress")
    return { label: "In Transit", key: "transit" };
  return { label: "Awaiting Loading", key: "pending" };
}

const STAGE_CLS = {
  delivered: "bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30",
  transit: "bg-blue-100   text-blue-700   border border-blue-200   dark:bg-blue-500/15   dark:text-blue-400   dark:border-blue-500/30",
  pending: "bg-amber-100  text-amber-700  border border-amber-200  dark:bg-amber-500/15  dark:text-amber-400  dark:border-amber-500/30",
};

const WORKFLOW_STEPS = [
  { key: "rfid", label: "RFID Scan" },
  { key: "loading", label: "Loading" },
  { key: "transit", label: "In Transit" },
  { key: "unloading", label: "Unloading" },
  { key: "done", label: "Delivered" },
];

function getActiveStep(b) {
  if (b?.unloadingConfirmed || b?.status === "completed") return 4;
  if (b?.loadingConfirmed || b?.status === "in-progress") return 2;
  if (b?.status === "accepted") return 1;
  return 0;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};
const stagger = { show: { transition: { staggerChildren: 0.08 } } };

/* ─── StatCard ────────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, lightCls, darkCls }) {
  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`relative overflow-hidden rounded-2xl border p-5 shadow-lg group transition-colors duration-300 ${lightCls} ${darkCls}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-slate-400 mb-2">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl icon-wrap">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-0.5 w-full opacity-30 group-hover:opacity-60 transition-opacity glow-line" />
    </motion.article>
  );
}

const STAT_VARIANTS = [
  {
    lightCls: "bg-white border-blue-200 shadow-blue-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-blue-500/20 dark:shadow-blue-500/10",
    iconLight: "bg-blue-100 text-blue-600",
    iconDark: "dark:bg-blue-500/10 dark:text-blue-400",
    glowLight: "bg-blue-400",
    glowDark: "dark:bg-blue-400",
  },
  {
    lightCls: "bg-white border-emerald-200 shadow-emerald-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-emerald-500/20 dark:shadow-emerald-500/10",
    iconLight: "bg-emerald-100 text-emerald-600",
    iconDark: "dark:bg-emerald-500/10 dark:text-emerald-400",
    glowLight: "bg-emerald-400",
    glowDark: "dark:bg-emerald-400",
  },
  {
    lightCls: "bg-white border-amber-200 shadow-amber-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-amber-500/20 dark:shadow-amber-500/10",
    iconLight: "bg-amber-100 text-amber-600",
    iconDark: "dark:bg-amber-500/10 dark:text-amber-400",
    glowLight: "bg-amber-400",
    glowDark: "dark:bg-amber-400",
  },
  {
    lightCls: "bg-white border-cyan-200 shadow-cyan-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-cyan-500/20 dark:shadow-cyan-500/10",
    iconLight: "bg-cyan-100 text-cyan-600",
    iconDark: "dark:bg-cyan-500/10 dark:text-cyan-400",
    glowLight: "bg-cyan-400",
    glowDark: "dark:bg-cyan-400",
  },
  {
    lightCls: "bg-white border-purple-200 shadow-purple-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-purple-500/20 dark:shadow-purple-500/10",
    iconLight: "bg-purple-100 text-purple-600",
    iconDark: "dark:bg-purple-500/10 dark:text-purple-400",
    glowLight: "bg-purple-400",
    glowDark: "dark:bg-purple-400",
  },
  {
    lightCls: "bg-white border-blue-200 shadow-blue-100",
    darkCls: "dark:bg-[#0d1b2e]/80 dark:border-blue-500/20 dark:shadow-blue-500/10",
    iconLight: "bg-blue-100 text-blue-600",
    iconDark: "dark:bg-blue-500/10 dark:text-blue-400",
    glowLight: "bg-blue-400",
    glowDark: "dark:bg-blue-400",
  },
];

/* ─── WorkflowTimeline ────────────────────────────────────────────────────── */
function WorkflowTimeline({ activeStep }) {
  return (
    <div className="flex items-center gap-0 mt-4 mb-1">
      {WORKFLOW_STEPS.map((step, i) => {
        const done = i < activeStep;
        const current = i === activeStep;
        return (
          <div key={step.key} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${done ? "bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.7)]" :
                current ? "bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.9)] scale-125" :
                  "bg-gray-300 dark:bg-slate-600"
                }`} />
              <span className={`text-[9px] font-medium whitespace-nowrap ${done || current ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-slate-500"
                }`}>
                {step.label}
              </span>
            </div>
            {i < WORKFLOW_STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-1 mb-3 transition-colors duration-300 ${done ? "bg-blue-400/60" : "bg-gray-200 dark:bg-slate-700"
                }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── BookingCard ─────────────────────────────────────────────────────────── */
function BookingCard({ booking, onConfirmLoading, onConfirmUnloading, isWorking }) {
  const stage = getStage(booking);
  const activeStep = getActiveStep(booking);

  // Check if booking is pending/unaccepted
  const isPending = booking.status === "pending" || booking.status === "unaccepted";

  // Only allow actions if booking is accepted
  const isAccepted = booking.status === "accepted" || booking.status === "in-progress" || booking.status === "completed";
  const canLoad = !booking.loadingConfirmed && isAccepted;
  const canUnload = booking.loadingConfirmed && !booking.unloadingConfirmed && isAccepted;

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-blue-500/15 bg-white dark:bg-[#0d1b2e]/90 backdrop-blur-sm p-5 shadow-lg dark:shadow-blue-900/20 group transition-colors duration-300 hover:border-blue-300 dark:hover:border-blue-500/30 hover:shadow-xl"
    >
      {/* top glow on hover — dark only */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden dark:block" />

      {/* header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight">
              {booking?.truck?.truckNumber || "Unknown Truck"}
            </h3>
            <p className="text-xs text-gray-400 dark:text-slate-400 mt-0.5">{formatDate(booking.createdAt)}</p>
          </div>
        </div>
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${STAGE_CLS[stage.key]}`}>
          {stage.label}
        </span>
      </div>

      {/* PENDING APPROVAL WARNING */}
      {isPending && (
        <div className="mb-4 p-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10">
          <div className="flex items-center gap-2 mb-1.5">
            <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              PENDING APPROVAL
            </span>
          </div>
          <p className="text-xs text-amber-600 dark:text-amber-400/90 leading-relaxed">
            This booking cannot proceed until approved by an employee.
          </p>
        </div>
      )}

      {/* details */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">Customer</p>
          <p className="text-sm text-gray-800 dark:text-slate-200 font-medium truncate">{booking?.customer?.name || "N/A"}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">Status</p>
          <p className="text-sm text-gray-800 dark:text-slate-200 font-medium capitalize">{booking.status}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">Cargo</p>
          <p className="text-sm text-gray-800 dark:text-slate-200 font-medium">{booking.cargoDetails}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">Route</p>
          <div className="flex items-center gap-1.5 text-sm text-gray-800 dark:text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-blue-500 shrink-0" />
            <span className="truncate">{booking.pickupLocation}</span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 shrink-0" />
            <span className="truncate">{booking.destination}</span>
          </div>
        </div>
      </div>

      {/* confirmation badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${booking.loadingConfirmed
          ? "bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30"
          : "bg-gray-100 text-gray-500 border border-gray-200 dark:bg-slate-700/50 dark:text-slate-400 dark:border-slate-600/40"
          }`}>
          <CheckCircle2 className="h-3 w-3" />
          Loading {booking.loadingConfirmed ? "Confirmed" : "Pending"}
        </span>
        <span className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${booking.unloadingConfirmed
          ? "bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30"
          : "bg-gray-100 text-gray-500 border border-gray-200 dark:bg-slate-700/50 dark:text-slate-400 dark:border-slate-600/40"
          }`}>
          <CheckCircle2 className="h-3 w-3" />
          Unloading {booking.unloadingConfirmed ? "Confirmed" : "Pending"}
        </span>
      </div>

      <WorkflowTimeline activeStep={activeStep} />

      {/* actions */}
      <div className="flex gap-2.5 mt-4">
        <button
          type="button"
          disabled={!canLoad || isWorking}
          onClick={() => onConfirmLoading(booking._id)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${canLoad && !isWorking
            ? "bg-gray-100 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-700 dark:bg-slate-700/60 dark:hover:bg-blue-600/30 dark:border-slate-600/50 dark:hover:border-blue-500/50 dark:text-slate-200 dark:hover:text-blue-300"
            : "bg-gray-50 border border-gray-100 text-gray-300 cursor-not-allowed opacity-50 dark:bg-slate-800/40 dark:border-slate-700/30 dark:text-slate-500"
            }`}
        >
          {isWorking && canLoad ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isPending ? (
            <Lock className="h-4 w-4" />
          ) : (
            <Package className="h-4 w-4" />
          )}
          {isWorking && canLoad ? "Confirming…" : "Confirm Loading"}
        </button>

        <button
          type="button"
          disabled={!canUnload || isWorking}
          onClick={() => onConfirmUnloading(booking._id)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${canUnload && !isWorking
            ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
            : "bg-gray-50 border border-gray-100 text-gray-300 cursor-not-allowed opacity-50 dark:bg-slate-800/40 dark:border-slate-700/30 dark:text-slate-500"
            }`}
        >
          {isWorking && canUnload ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isPending ? (
            <Lock className="h-4 w-4" />
          ) : (
            <Navigation className="h-4 w-4" />
          )}
          {isWorking && canUnload ? "Confirming…" : "Confirm Unloading"}
        </button>
      </div>
    </motion.article>
  );
}

/* ─── DriverDashboard ─────────────────────────────────────────────────────── */
export function DriverDashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [driverStats, setDriverStats] = useState({ averageRating: 0, ratingsCount: 0 });
  const [workingBookingId, setWorkingBookingId] = useState("");

  const loadDriverData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [bookingsData, reviewsData] = await Promise.all([
        getDriverBookings(),
        getDriverReviews(),
      ]);
      setBookings(Array.isArray(bookingsData?.bookings) ? bookingsData.bookings : []);
      setDriverStats(bookingsData?.driver || { averageRating: 0, ratingsCount: 0 });
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
    } catch (err) {
      setError(err.message || "Failed to load driver dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void loadDriverData(), 0);
    return () => clearTimeout(t);
  }, [loadDriverData]);

  // Real-time updates for driver bookings
  useRealtimeEvents({
    [REALTIME_EVENTS.BOOKING_CREATED]: (data) => {
      console.log('[Driver] Booking created:', data);
      // Reload to check if this booking is assigned to driver's truck
      loadDriverData();
    },
    [REALTIME_EVENTS.BOOKING_ACCEPTED]: (data) => {
      console.log('[Driver] Booking accepted:', data);
      if (data?.booking) {
        setBookings(prev => {
          const exists = prev.find(b => b._id === data.booking._id);
          if (exists) {
            return prev.map(b => b._id === data.booking._id ? data.booking : b);
          }
          return prev;
        });
      }
    },
    [REALTIME_EVENTS.BOOKING_STATUS_CHANGED]: (data) => {
      console.log('[Driver] Booking status changed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
      }
    },
    [REALTIME_EVENTS.LOADING_CONFIRMED]: (data) => {
      console.log('[Driver] Loading confirmed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
      }
    },
    [REALTIME_EVENTS.UNLOADING_CONFIRMED]: (data) => {
      console.log('[Driver] Unloading confirmed:', data);
      if (data?.booking) {
        setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
      }
    },
    [REALTIME_EVENTS.REVIEW_SUBMITTED]: (data) => {
      console.log('[Driver] Review submitted:', data);
      // Reload reviews to get the new one
      loadDriverData();
    },
  }, [loadDriverData]);

  const assignedCount = useMemo(() => bookings.length, [bookings]);
  const completedCount = useMemo(() => bookings.filter((b) => b.unloadingConfirmed || b.status === "completed").length, [bookings]);
  const pendingCount = useMemo(() => bookings.filter((b) => !b.loadingConfirmed && b.status !== "completed").length, [bookings]);
  const inTransitCount = useMemo(() => bookings.filter((b) => b.loadingConfirmed && !b.unloadingConfirmed).length, [bookings]);

  async function handleConfirmLoading(bookingId) {
    setMessage(""); setActionError(""); setWorkingBookingId(bookingId);
    try {
      await confirmLoading(bookingId);
      setMessage("Loading confirmed successfully.");
      await loadDriverData();
    } catch (err) {
      setActionError(err.message || "Failed to confirm loading");
    } finally { setWorkingBookingId(""); }
  }

  async function handleConfirmUnloading(bookingId) {
    setMessage(""); setActionError(""); setWorkingBookingId(bookingId);
    try {
      await confirmUnloading(bookingId);
      setMessage("Unloading confirmed. Delivery completed.");
      await loadDriverData();
    } catch (err) {
      setActionError(err.message || "Failed to confirm unloading");
    } finally { setWorkingBookingId(""); }
  }

  const STATS = [
    { icon: Truck, label: "Assigned Cargo", value: assignedCount },
    { icon: CheckCircle2, label: "Completed Deliveries", value: completedCount },
    { icon: Clock, label: "Pending Deliveries", value: pendingCount },
    { icon: Navigation, label: "In Transit", value: inTransitCount },
    { icon: Star, label: "Average Rating", value: Number(driverStats.averageRating || 0).toFixed(1) },
    { icon: TrendingUp, label: "Total Ratings", value: driverStats.ratingsCount || 0 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#060d1a] text-gray-900 dark:text-gray-100 transition-colors duration-300">

      <DriverNavbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-10 pb-12 border-b border-gray-200 dark:border-blue-500/12">
        {/* light bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-[#1E40AF]/20 dark:via-[#081220] dark:to-[#14B8A6]/10 transition-colors duration-300" aria-hidden />
        {/* grid overlay */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
          style={{ backgroundImage: "linear-gradient(rgba(59,130,246,1) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,1) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        {/* glow orbs — dark only */}
        <div className="pointer-events-none absolute -top-32 -left-20 w-96 h-96 rounded-full opacity-0 dark:opacity-100 transition-opacity duration-300"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18), transparent 70%)", filter: "blur(80px)" }} />
        <div className="pointer-events-none absolute -bottom-20 right-[5%] w-72 h-72 rounded-full opacity-0 dark:opacity-100 transition-opacity duration-300"
          style={{ background: "radial-gradient(circle, rgba(20,184,166,0.12), transparent 70%)", filter: "blur(80px)" }} />

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        >
          {/* badges */}
          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { icon: Activity, label: "Live Operations" },
              { icon: Radio, label: "RFID Synced" },
              { icon: Navigation, label: "Route Monitoring" },
              { icon: Wifi, label: "Active Deliveries" },
            ].map(({ icon: Icon, label }) => (
              <span key={label}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide
                  bg-blue-100 text-blue-700 border border-blue-200
                  dark:bg-blue-500/12 dark:text-blue-300 dark:border-blue-500/25"
              >
                <Icon className="h-3 w-3" />{label}
              </span>
            ))}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-3">
            Driver Operations Center
          </h1>
          <p className="text-base text-gray-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Welcome back,{" "}
            <strong className="text-blue-600 dark:text-blue-300">{user?.name}</strong>.
            Track cargo assignments, RFID onboarding status, delivery progress, and transport workflow in real time.
          </p>
        </motion.div>
      </section>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">

        {/* stats */}
        <motion.section variants={stagger} initial="hidden" animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {STATS.map((s, i) => (
            <StatCard
              key={s.label}
              icon={s.icon}
              label={s.label}
              value={s.value}
              lightCls={STAT_VARIANTS[i].lightCls}
              darkCls={STAT_VARIANTS[i].darkCls}
            />
          ))}
        </motion.section>

        {/* banners */}
        <AnimatePresence>
          {message && (
            <motion.div key="msg" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium
                bg-emerald-50 border border-emerald-200 text-emerald-700
                dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />{message}
            </motion.div>
          )}
          {actionError && (
            <motion.div key="err" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium
                bg-red-50 border border-red-200 text-red-700
                dark:bg-red-500/10 dark:border-red-500/25 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />{actionError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* main + side */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">

          {/* bookings */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                <Package className="h-5 w-5 text-blue-500" />
                Assigned Cargo
              </h2>
              <span className="text-sm text-gray-400 dark:text-slate-500">{assignedCount} total</span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-gray-200 dark:border-blue-500/15 bg-white dark:bg-[#0d1b2e]/50 text-gray-400 dark:text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                <span className="text-sm">Loading assignments…</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/5 text-red-500 dark:text-red-400">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">{error}</span>
              </div>
            ) : bookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-gray-200 dark:border-blue-500/15 bg-white dark:bg-[#0d1b2e]/50 text-gray-400 dark:text-slate-500">
                <Truck className="h-8 w-8 text-gray-300 dark:text-slate-600" />
                <span className="text-sm">No bookings assigned yet.</span>
              </div>
            ) : (
              <motion.div variants={stagger} initial="hidden" animate="show"
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {bookings.map((booking) => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    onConfirmLoading={handleConfirmLoading}
                    onConfirmUnloading={handleConfirmUnloading}
                    isWorking={workingBookingId === booking._id}
                  />
                ))}
              </motion.div>
            )}
          </div>

          {/* side panel */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.2 }}
            className="rounded-2xl border border-gray-200 dark:border-blue-500/15
              bg-white dark:bg-[#0d1b2e]/85 backdrop-blur-sm
              shadow-lg dark:shadow-blue-900/20 p-5 sticky top-6 transition-colors duration-300"
          >
            {/* live indicator */}
            <div className="flex items-center gap-2 mb-4">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.7)] animate-pulse" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-slate-400">Driver Status</span>
            </div>

            {/* identity */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                {user?.name?.[0]?.toUpperCase() ?? "D"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 dark:text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>

            <div className="h-px bg-gray-100 dark:bg-blue-500/10 my-4" />

            {/* rows */}
            {[
              { icon: Radio, label: "RFID Sync", value: null, pill: "Active", pillCls: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30" },
              { icon: TrendingUp, label: "Efficiency", value: assignedCount > 0 ? `${Math.round((completedCount / assignedCount) * 100)}%` : "—", pill: null, pillCls: "" },
              { icon: Star, label: "Rating", value: `${Number(driverStats.averageRating || 0).toFixed(1)} ★`, pill: null, pillCls: "" },
              { icon: Shield, label: "Auth", value: null, pill: "Verified", pillCls: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/30" },
            ].map(({ icon: Icon, label, value, pill, pillCls }) => (
              <div key={label} className="flex items-center justify-between gap-2 py-2.5 border-b border-gray-50 dark:border-white/5 last:border-0">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                  <span className="text-sm text-gray-600 dark:text-slate-300">{label}</span>
                </div>
                {pill ? (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${pillCls}`}>{pill}</span>
                ) : (
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{value}</span>
                )}
              </div>
            ))}

            <div className="h-px bg-gray-100 dark:bg-blue-500/10 my-4" />

            {/* activity feed */}
            <p className="text-[10px] uppercase tracking-widest text-gray-400 dark:text-slate-500 font-semibold mb-3">Activity Feed</p>
            <div className="flex flex-col gap-2">
              {bookings.slice(0, 4).map((b) => {
                const s = getStage(b);
                return (
                  <div key={b._id}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg
                      bg-gray-50 border border-gray-100
                      dark:bg-white/3 dark:border-white/5"
                  >
                    <div className={`h-2 w-2 rounded-full shrink-0 ${s.key === "delivered" ? "bg-emerald-500" :
                      s.key === "transit" ? "bg-blue-500" : "bg-amber-500"
                      }`} />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-700 dark:text-slate-300 font-medium truncate">
                        {b?.truck?.truckNumber || "Truck"}
                      </p>
                      <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{s.label}</p>
                    </div>
                  </div>
                );
              })}
              {bookings.length === 0 && (
                <p className="text-xs text-gray-400 dark:text-slate-500 text-center py-2">No activity yet</p>
              )}
            </div>
          </motion.aside>
        </div>

        {/* ═══ CUSTOMER FEEDBACK & RATINGS SECTION ═══ */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                <MessageSquare className="h-5 w-5 text-teal-500" />
                Customer Feedback & Ratings
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                See what customers are saying about your deliveries
              </p>
            </div>
            <span className="text-sm text-gray-400 dark:text-slate-500">{reviews.length} reviews</span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-gray-200 dark:border-blue-500/15 bg-white dark:bg-[#0d1b2e]/50 text-gray-400 dark:text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
              <span className="text-sm">Loading reviews…</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-gray-200 dark:border-blue-500/15 bg-white dark:bg-[#0d1b2e]/50 text-gray-400 dark:text-slate-500">
              <MessageSquare className="h-8 w-8 text-gray-300 dark:text-slate-600" />
              <span className="text-sm">No customer reviews yet.</span>
              <p className="text-xs text-gray-400 dark:text-slate-500">Complete deliveries to receive feedback</p>
            </div>
          ) : (
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {reviews.map((review, index) => (
                <motion.article
                  key={review._id || index}
                  variants={fadeUp}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-teal-500/15 bg-white dark:bg-[#0d1b2e]/90 backdrop-blur-sm p-5 shadow-lg dark:shadow-teal-900/20 group transition-colors duration-300 hover:border-teal-300 dark:hover:border-teal-500/30 hover:shadow-xl"
                >
                  {/* top glow on hover */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden dark:block" />

                  {/* customer header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-teal-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {review?.customerName?.[0]?.toUpperCase() || <User className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white text-sm leading-tight">
                          {review?.customerName || "Anonymous"}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-slate-400 mt-0.5">
                          {formatDate(review?.createdAt)}
                        </p>
                      </div>
                    </div>
                    {review?.verified && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>

                  {/* star rating */}
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < (review?.rating || 0)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-gray-200 text-gray-200 dark:fill-slate-700 dark:text-slate-700"
                          }`}
                      />
                    ))}
                    <span className="ml-1 text-sm font-bold text-gray-900 dark:text-white">
                      {review?.rating || 0}.0
                    </span>
                  </div>

                  {/* review comment */}
                  {review?.comment && (
                    <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed mb-4 italic">
                      "{review.comment}"
                    </p>
                  )}

                  {/* delivery details */}
                  <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-white/5">
                    {review?.cargoDetails && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">
                          Cargo
                        </p>
                        <p className="text-xs text-gray-800 dark:text-slate-200 font-medium">
                          {review.cargoDetails}
                        </p>
                      </div>
                    )}
                    {review?.route && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">
                          Route
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-gray-800 dark:text-slate-200">
                          <MapPin className="h-3 w-3 text-teal-500 shrink-0" />
                          <span className="truncate">{review.route.from}</span>
                          <ChevronRight className="h-3 w-3 text-gray-400 shrink-0" />
                          <span className="truncate">{review.route.to}</span>
                        </div>
                      </div>
                    )}
                    {review?.deliveryDate && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-slate-500 font-semibold mb-0.5">
                          Delivered
                        </p>
                        <p className="text-xs text-gray-800 dark:text-slate-200 font-medium">
                          {formatDate(review.deliveryDate)}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </motion.section>
      </div>
    </div>
  );
}
