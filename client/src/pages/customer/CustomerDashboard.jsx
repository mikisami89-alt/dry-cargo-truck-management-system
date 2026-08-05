import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
  Truck,
  ShieldCheck,
  Map,
  Clock,
  LogOut,
  Bell,
  User as UserIcon,
  ChevronDown,
  X,
  CheckCircle2,
  AlertCircle,
  Package,
  MapPin,
  Calendar,
  Activity,
  Lock,
  Sun,
  Moon
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { createBooking } from "@/services/booking.service";
import { getAvailableTrucks } from "@/services/truck.service";
import { ROUTES } from "@/utils/constants";
import { CustomerNavbar } from "@/components/layout/CustomerNavbar";
import { useRealtimeEvents, REALTIME_EVENTS } from "@/context/RealtimeProvider";

const CAPACITY_OPTIONS = [
  { label: "Any Capacity", value: "any" },
  { label: "Up to 10 tons", value: "0-10" },
  { label: "10 to 20 tons", value: "10-20" },
  { label: "20 to 30 tons", value: "20-30" },
  { label: "30+ tons", value: "30-9999" },
];

function parseRange(range) {
  if (!range || range === "any") return [0, Number.POSITIVE_INFINITY];
  const [min, max] = range.split("-").map(Number);
  return [Number.isFinite(min) ? min : 0, Number.isFinite(max) ? max : Number.POSITIVE_INFINITY];
}

export function CustomerDashboard() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ownershipFilter, setOwnershipFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("any");
  const [search, setSearch] = useState("");
  const [truckTypeFilter, setTruckTypeFilter] = useState("all");

  const [selectedTruck, setSelectedTruck] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTruck, setBookingTruck] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    cargoDetails: "",
    pickupLocation: "",
    destination: "",
    reservationDateTime: "",
  });

  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    async function loadTrucks() {
      setLoading(true);
      setError("");
      try {
        const data = await getAvailableTrucks();
        setTrucks(data || []);
      } catch (err) {
        setError(err.message || "Failed to load available trucks");
      } finally {
        setLoading(false);
      }
    }
    loadTrucks();
  }, []);

  // Real-time updates for trucks
  useRealtimeEvents({
    [REALTIME_EVENTS.TRUCK_CREATED]: (data) => {
      console.log('[Customer] Truck created:', data);
      if (data?.truck) {
        setTrucks(prev => [data.truck, ...prev]);
      }
    },
    [REALTIME_EVENTS.TRUCK_UPDATED]: (data) => {
      console.log('[Customer] Truck updated:', data);
      if (data?.truck) {
        setTrucks(prev => prev.map(t => t._id === data.truck._id ? data.truck : t));
      }
    },
    [REALTIME_EVENTS.TRUCK_STATUS_CHANGED]: (data) => {
      console.log('[Customer] Truck status changed:', data);
      if (data?.truck) {
        setTrucks(prev => prev.map(t => t._id === data.truck._id ? { ...t, status: data.truck.status } : t));
      }
    },
    [REALTIME_EVENTS.TRUCK_ASSIGNED]: (data) => {
      console.log('[Customer] Truck assigned:', data);
      if (data?.truck) {
        setTrucks(prev => prev.map(t => t._id === data.truck._id ? data.truck : t));
      }
    },
  }, []);

  const filteredTrucks = useMemo(() => {
    const searchNormalized = search.trim().toLowerCase();
    const [capacityMin, capacityMax] = parseRange(capacityFilter);

    return trucks.filter((truck) => {
      const truckNumber = String(truck?.truckNumber || "").toLowerCase();
      const ownership = String(truck?.ownershipType || "").toLowerCase();
      const type = String(truck?.truckType || "other").toLowerCase();
      const capacity = Number(truck?.capacity || 0);

      const matchesSearch = !searchNormalized || truckNumber.includes(searchNormalized);
      const matchesOwnership = ownershipFilter === "all" || ownership === ownershipFilter.toLowerCase();
      const matchesType = truckTypeFilter === "all" || type === truckTypeFilter.toLowerCase();
      const matchesCapacity = capacity >= capacityMin && capacity <= capacityMax;

      return matchesSearch && matchesOwnership && matchesType && matchesCapacity;
    });
  }, [trucks, search, ownershipFilter, truckTypeFilter, capacityFilter]);

  function openBookModal(truck) {
    setBookingTruck(truck);
    setBookingOpen(true);
    setBookingError("");
    setBookingMessage("");
    setBookingForm({ cargoDetails: "", pickupLocation: "", destination: "", reservationDateTime: "" });
  }

  function closeBookModal() {
    setBookingOpen(false);
    setBookingTruck(null);
    setBookingSubmitting(false);
  }

  async function submitBooking(e) {
    e.preventDefault();
    if (!bookingTruck?._id) return;

    // Frontend validation for past datetime
    if (bookingForm.reservationDateTime) {
      const selectedDateTime = new Date(bookingForm.reservationDateTime);
      const now = new Date();

      if (selectedDateTime <= now) {
        setBookingError("Reservation time cannot be in the past. Please select a future date and time.");
        return;
      }
    }

    setBookingError("");
    setBookingMessage("");
    setBookingSubmitting(true);
    try {
      await createBooking({
        truckId: bookingTruck._id,
        cargoDetails: bookingForm.cargoDetails,
        pickupLocation: bookingForm.pickupLocation,
        destination: bookingForm.destination,
        reservationDateTime: bookingForm.reservationDateTime || undefined,
      });
      setBookingMessage("Truck reserved successfully. Your booking has been created.");
      setBookingForm({ cargoDetails: "", pickupLocation: "", destination: "", reservationDateTime: "" });
    } catch (err) {
      setBookingError(err.message || "Failed to reserve truck");
    } finally {
      setBookingSubmitting(false);
    }
  }

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#081220] text-gray-900 dark:text-gray-100 selection:bg-[#1E40AF]/30 transition-colors duration-300">
      {/* 1. STICKY NAVBAR */}
      <CustomerNavbar />

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-28 md:pt-28 md:pb-36 border-b border-gray-200 dark:border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-[#1E40AF]/20 dark:via-[#081220] dark:to-[#14B8A6]/10 transition-colors duration-300" aria-hidden />
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{
            backgroundImage: "radial-gradient(circle at 20% 30%, rgba(20, 184, 166, 0.15), transparent 40%), radial-gradient(circle at 80% 70%, rgba(30, 64, 175, 0.2), transparent 45%)",
            backgroundSize: "200% 200%",
          }}
        />
        <div className="pointer-events-none absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)", backgroundSize: "64px 64px" }} />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#14B8A6]/10 border border-[#14B8A6]/20 text-[#14B8A6] text-xs font-bold tracking-wide uppercase mb-6 shadow-[0_0_15px_rgba(20,184,166,0.1)]">
                <Activity className="w-4 h-4" /> Live Marketplace
              </div>
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-4xl md:text-5xl mb-6">
                Find the Right Truck <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1E40AF] to-[#14B8A6] dark:from-[#14B8A6] dark:to-[#8B5CF6]">For Your Cargo</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl leading-relaxed">
                Browse our verified network of dry cargo trucks. Reserve capacity instantly with real-time availability and secure RFID-tracked operations.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1E40AF]/30 dark:shadow-[0_0_20px_rgba(30,64,175,0.4)] transition-all hover:scale-[1.02] hover:shadow-xl">
                  <Search className="w-4 h-4" /> Explore Trucks
                </button>
                <Link to={ROUTES.CUSTOMER_BOOKINGS} className="flex items-center gap-2 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-8 py-3.5 text-sm font-bold text-gray-700 dark:text-white transition-all hover:bg-gray-50 dark:hover:bg-white/10 shadow-sm">
                  <Package className="w-4 h-4" /> My Reservations
                </Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2 }} className="hidden lg:block relative">
              <div className="absolute inset-0 bg-[#14B8A6]/20 blur-[100px] rounded-full"></div>
              {/* Decorative Graphic mimicking a dashboard UI / logistics map */}
              <div className="relative bg-white/80 dark:bg-[#0F172A]/80 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/10 pb-4 mb-6">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="text-xs text-gray-500 font-mono">LIVE_TRACKING_SYS</div>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5">
                      <div className={`p-3 rounded-lg ${i === 1 ? 'bg-[#14B8A6]/10 text-[#14B8A6]' : 'bg-[#1E40AF]/10 text-[#1E40AF] dark:text-blue-400'}`}>
                        <Truck className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="h-4 w-24 bg-gray-200 dark:bg-white/20 rounded mb-2"></div>
                        <div className="h-3 w-40 bg-gray-100 dark:bg-white/10 rounded"></div>
                      </div>
                      <div className="w-16 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-white dark:bg-transparent">
                        <div className="w-2 h-2 rounded-full bg-green-500 dark:bg-green-400 animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating elements */}
              <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-10 -right-10 bg-white dark:bg-[#081220] border border-[#14B8A6]/30 p-4 rounded-2xl shadow-xl dark:shadow-[0_0_30px_rgba(20,184,166,0.15)] flex items-center gap-3">
                <div className="p-2 bg-[#14B8A6]/10 dark:bg-[#14B8A6]/20 rounded-full"><ShieldCheck className="w-5 h-5 text-[#14B8A6]" /></div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Security</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">RFID Verified</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. LIVE STATS */}
      <section className="relative z-10 -mt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: "Available Trucks", value: trucks.length, icon: Truck, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-400/10", border: "border-blue-200 dark:border-blue-400/20" },
            { label: "Total Capacity", value: `${trucks.reduce((acc, t) => acc + (Number(t.capacity) || 0), 0)}t`, icon: Package, color: "text-teal-600 dark:text-[#14B8A6]", bg: "bg-teal-100 dark:bg-[#14B8A6]/10", border: "border-teal-200 dark:border-[#14B8A6]/20" },
            { label: "Verified Fleet", value: "100%", icon: ShieldCheck, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-400/10", border: "border-purple-200 dark:border-purple-400/20" },
            { label: "Active Routes", value: "24/7", icon: Activity, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-400/10", border: "border-emerald-200 dark:border-emerald-400/20" },
          ].map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: idx * 0.1 }} className="bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-xl hover:shadow-2xl transition-all">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} border ${stat.border}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. MAIN LAYOUT (SIDEBAR + GRID) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* FILTER SIDEBAR */}
          <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-full lg:w-80 shrink-0">
            <div className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 rounded-3xl p-6 sticky top-28 shadow-xl overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#1E40AF] to-[#14B8A6]"></div>
              <div className="flex items-center gap-2 mb-6">
                <Filter className="w-5 h-5 text-[#14B8A6]" />
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Filter Fleet</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Search Trucks</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <input
                      type="text"
                      placeholder="e.g. DC-102"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Ownership</label>
                  <div className="relative">
                    <select
                      value={ownershipFilter}
                      onChange={(e) => setOwnershipFilter(e.target.value)}
                      className="w-full appearance-none bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-4 pr-10 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] transition-all"
                    >
                      <option value="all">All Ownership</option>
                      <option value="company">Company Fleet</option>
                      <option value="driver">Driver-owned</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Truck Variant</label>
                  <div className="relative">
                    <select
                      value={truckTypeFilter}
                      onChange={(e) => setTruckTypeFilter(e.target.value)}
                      className="w-full appearance-none bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-4 pr-10 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] transition-all"
                    >
                      <option value="all">All Types</option>
                      <option value="flatbed">Flatbed</option>
                      <option value="box">Box Truck</option>
                      <option value="refrigerated">Refrigerated</option>
                      <option value="tanker">Tanker</option>
                      <option value="other">Other</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Capacity</label>
                  <div className="relative">
                    <select
                      value={capacityFilter}
                      onChange={(e) => setCapacityFilter(e.target.value)}
                      className="w-full appearance-none bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-4 pr-10 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] transition-all"
                    >
                      {CAPACITY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/10 flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{filteredTrucks.length}</strong> Results</span>
                <button
                  onClick={() => { setSearch(""); setOwnershipFilter("all"); setTruckTypeFilter("all"); setCapacityFilter("any"); }}
                  className="text-xs text-[#14B8A6] hover:text-[#14B8A6]/80 font-medium transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </motion.aside>

          {/* TRUCK GRID */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/5 rounded-3xl h-[320px] animate-pulse p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                      <div className="h-6 w-24 bg-gray-200 dark:bg-white/10 rounded-md"></div>
                      <div className="h-6 w-20 bg-gray-100 dark:bg-white/5 rounded-full"></div>
                    </div>
                    <div className="space-y-4 flex-1">
                      <div className="h-4 w-3/4 bg-gray-100 dark:bg-white/5 rounded"></div>
                      <div className="h-4 w-1/2 bg-gray-100 dark:bg-white/5 rounded"></div>
                      <div className="h-4 w-2/3 bg-gray-100 dark:bg-white/5 rounded"></div>
                    </div>
                    <div className="flex gap-3 mt-4">
                      <div className="h-10 flex-1 bg-gray-100 dark:bg-white/5 rounded-xl"></div>
                      <div className="h-10 flex-1 bg-gray-200 dark:bg-white/10 rounded-xl"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-3xl p-8 text-center flex flex-col items-center justify-center">
                <AlertCircle className="w-12 h-12 text-red-500 dark:text-red-400 mb-4" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Error Loading Fleet</h3>
                <p className="text-red-600 dark:text-red-300">{error}</p>
              </div>
            ) : filteredTrucks.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/5 rounded-3xl p-16 text-center flex flex-col items-center justify-center h-full min-h-[400px]">
                <div className="w-24 h-24 bg-[#1E40AF]/10 rounded-full flex items-center justify-center mb-6 border border-[#1E40AF]/20">
                  <Search className="w-10 h-10 text-[#1E40AF]" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No Trucks Found</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">We couldn't find any trucks matching your current filters. Try adjusting your criteria to see more options.</p>
                <button
                  onClick={() => { setSearch(""); setOwnershipFilter("all"); setTruckTypeFilter("all"); setCapacityFilter("any"); }}
                  className="rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-6 py-2.5 text-sm font-medium text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                >
                  Clear all filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.05 }
                  }
                }}
              >
                <AnimatePresence>
                  {filteredTrucks.map((truck) => (
                    <motion.article
                      key={truck._id}
                      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                      whileHover={{ y: -5, transition: { duration: 0.2 } }}
                      className="group bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 hover:border-[#14B8A6]/50 rounded-3xl overflow-hidden shadow-lg hover:shadow-[0_10px_30px_rgba(20,184,166,0.1)] transition-all duration-300 flex flex-col"
                    >
                      {/* Card Header Banner */}
                      <div className="relative h-24 bg-gradient-to-r from-[#1E40AF]/10 to-gray-50 dark:from-[#1E40AF]/40 dark:to-[#0F172A] p-5 flex justify-between items-start border-b border-gray-100 dark:border-white/5">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#14B8A6]/20 dark:bg-[#14B8A6]/10 blur-[40px] rounded-full mix-blend-multiply dark:mix-blend-screen pointer-events-none"></div>
                        <div>
                          <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{truck.truckNumber}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{truck.truckType || "Cargo Truck"}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500"></span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{truck.ownershipType === "driver" ? "Driver Owned" : "Company Fleet"}</span>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm flex items-center gap-1.5
                          ${truck.status === 'available' ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20' :
                            truck.status === 'in-transit' ? 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20' :
                              'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${truck.status === 'available' ? 'bg-green-500 dark:bg-green-400 animate-pulse' : truck.status === 'in-transit' ? 'bg-yellow-500 dark:bg-yellow-400' : 'bg-red-500 dark:bg-red-400'}`}></div>
                          {truck.status}
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col relative">
                        {truck.ownershipType === "driver" && (
                          <div className="absolute top-4 right-5 flex items-center gap-1 bg-teal-50 dark:bg-[#14B8A6]/10 border border-teal-200 dark:border-[#14B8A6]/30 px-2 py-1 rounded-md text-teal-700 dark:text-[#14B8A6] text-[10px] font-bold uppercase tracking-widest shadow-[0_0_10px_rgba(20,184,166,0.1)] dark:shadow-[0_0_10px_rgba(20,184,166,0.2)]">
                            <ShieldCheck className="w-3 h-3" /> RFID
                          </div>
                        )}

                        <div className="space-y-4 mb-6 mt-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-white/5 flex items-center justify-center shrink-0 border border-gray-200 dark:border-white/5">
                              <Package className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Capacity</p>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">{truck.capacity} Tons Max</p>
                            </div>
                          </div>

                          {truck.ownershipType === "driver" && truck.driver && (
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-white/5 flex items-center justify-center shrink-0 border border-gray-200 dark:border-white/5">
                                <UserIcon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Driver Rating</p>
                                <div className="flex items-center gap-1">
                                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {truck.driver.averageRating > 0 ? truck.driver.averageRating.toFixed(1) : "New"}
                                  </span>
                                  <span className="text-yellow-500 text-xs">★</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Card Actions */}
                        <div className="mt-auto grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 dark:border-white/5">
                          <button
                            type="button"
                            className="w-full py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-white bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                            onClick={() => setSelectedTruck(truck)}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#1E40AF] to-[#2563EB] shadow-md hover:shadow-lg dark:hover:shadow-[0_0_15px_rgba(30,64,175,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => openBookModal(truck)}
                            disabled={truck.status !== "available"}
                          >
                            Reserve
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* 5. WHY BOOK WITH US SECTION */}
      <section className="bg-white dark:bg-[#0F172A] border-y border-gray-200 dark:border-white/5 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-50 via-white to-white dark:from-[#1E40AF]/10 dark:via-[#081220]/0 dark:to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-4">Enterprise Grade Logistics</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Our marketplace is built on state-of-the-art RFID tracking and verified fleet infrastructure to guarantee the safety of your cargo.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: ShieldCheck, title: "Verified Trucks", desc: "Every truck and driver is thoroughly vetted and continually monitored." },
              { icon: Lock, title: "Secure Booking", desc: "Enterprise-grade reservation system with instant confirmation." },
              { icon: MapPin, title: "RFID Tracking", desc: "Monitor your cargo's journey through our network of RFID gate scanners." },
              { icon: Clock, title: "24/7 Operations", desc: "Our logistics team and platform are available around the clock." }
            ].map((feature, idx) => (
              <div key={idx} className="group p-6 rounded-3xl bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/5 hover:border-[#1E40AF]/50 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-[#1E40AF]/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform group-hover:bg-blue-200 dark:group-hover:bg-[#1E40AF]/30">
                  <feature.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODALS */}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedTruck && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-gray-900/40 dark:bg-[#081220]/80 backdrop-blur-sm" onClick={() => setSelectedTruck(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-white/[0.02]">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{selectedTruck.truckNumber} Details</h3>
                <button onClick={() => setSelectedTruck(null)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-[#081220] p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Status</p>
                    <p className="text-gray-900 dark:text-white font-medium capitalize">{selectedTruck.status}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-[#081220] p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Capacity</p>
                    <p className="text-gray-900 dark:text-white font-medium">{selectedTruck.capacity} Tons</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-[#081220] p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Variant</p>
                    <p className="text-gray-900 dark:text-white font-medium capitalize">{selectedTruck.truckType || "Other"}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-[#081220] p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Ownership</p>
                    <p className="text-gray-900 dark:text-white font-medium capitalize">{selectedTruck.ownershipType === "driver" ? "Driver Owned" : "Company Fleet"}</p>
                  </div>
                </div>
                {selectedTruck.ownershipType === "driver" && selectedTruck.driver && (
                  <div className="bg-teal-50 dark:bg-[#14B8A6]/5 border border-teal-200 dark:border-[#14B8A6]/20 p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs text-teal-700 dark:text-[#14B8A6] uppercase font-bold tracking-wider mb-1">Verified Driver Rating</p>
                      <div className="flex items-center gap-1">
                        <span className="text-lg font-bold text-gray-900 dark:text-white">{selectedTruck.driver.averageRating > 0 ? selectedTruck.driver.averageRating.toFixed(1) : "New"}</span>
                        <span className="text-yellow-500 text-sm">★</span>
                      </div>
                    </div>
                    <ShieldCheck className="w-8 h-8 text-teal-300 dark:text-[#14B8A6]/50" />
                  </div>
                )}
              </div>
              <div className="p-6 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#081220]/50 grid grid-cols-2 gap-4">
                <button type="button" className="py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-white bg-white dark:bg-white/5 border border-gray-200 dark:border-transparent hover:bg-gray-100 dark:hover:bg-white/10 transition-colors" onClick={() => setSelectedTruck(null)}>
                  Close
                </button>
                <button
                  type="button"
                  className="py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#1E40AF] to-[#2563EB] hover:shadow-lg dark:hover:shadow-[0_0_15px_rgba(30,64,175,0.5)] transition-all disabled:opacity-50"
                  onClick={() => { setSelectedTruck(null); openBookModal(selectedTruck); }}
                  disabled={selectedTruck.status !== "available"}
                >
                  Reserve Truck
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingOpen && bookingTruck && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-gray-900/40 dark:bg-[#081220]/80 backdrop-blur-sm" onClick={closeBookModal} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-start bg-gray-50 dark:bg-white/[0.02]">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Reserve {bookingTruck.truckNumber}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Capacity: {bookingTruck.capacity}t • {bookingTruck.ownershipType === "driver" ? "Driver-owned" : "Company fleet"}</p>
                </div>
                <button onClick={closeBookModal} className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto">
                <form id="booking-form" onSubmit={submitBooking} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cargo Details</label>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="text"
                        value={bookingForm.cargoDetails}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, cargoDetails: e.target.value }))}
                        placeholder="e.g. Packaged grains, 15 tons"
                        required
                        className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Pickup Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="text"
                        value={bookingForm.pickupLocation}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, pickupLocation: e.target.value }))}
                        placeholder="e.g. Kano Industrial Zone"
                        required
                        className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Destination</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="text"
                        value={bookingForm.destination}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, destination: e.target.value }))}
                        placeholder="e.g. Lagos Port Warehouse 4"
                        required
                        className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Reservation Date & Time <span className="text-gray-400 dark:text-gray-500 font-normal">(Optional)</span></label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                      <input
                        type="datetime-local"
                        value={bookingForm.reservationDateTime}
                        onChange={(e) => setBookingForm((prev) => ({ ...prev, reservationDateTime: e.target.value }))}
                        min={new Date().toISOString().slice(0, 16)}
                        className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF] transition-all dark:[color-scheme:dark]"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Select your preferred loading date and time. Must be in the future.</p>
                  </div>

                  {bookingError && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex gap-3 items-start">
                      <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700 dark:text-red-300">{bookingError}</p>
                    </motion.div>
                  )}
                  {bookingMessage && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl flex gap-3 items-start">
                      <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-green-700 dark:text-green-300">{bookingMessage}</p>
                    </motion.div>
                  )}
                </form>
              </div>

              <div className="p-6 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#081220]/50 grid grid-cols-2 gap-4 shrink-0">
                <button type="button" className="py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-white bg-white dark:bg-white/5 border border-gray-200 dark:border-transparent hover:bg-gray-100 dark:hover:bg-white/10 transition-colors" onClick={closeBookModal}>
                  Cancel
                </button>
                <button
                  form="booking-form"
                  type="submit"
                  className="py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#1E40AF] to-[#2563EB] hover:shadow-lg dark:hover:shadow-[0_0_15px_rgba(30,64,175,0.5)] transition-all disabled:opacity-50 flex items-center justify-center"
                  disabled={bookingSubmitting}
                >
                  {bookingSubmitting ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Reserving...
                    </span>
                  ) : "Confirm Reservation"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
