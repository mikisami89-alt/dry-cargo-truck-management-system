import { useState, useRef, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Truck, Package, Navigation, Bell, User as UserIcon, LogOut, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { ROUTES } from "@/utils/constants";
import { getDriverBookings } from "@/services/driver.service";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function DriverNavbar() {
    const { t } = useTranslation("common");
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [notifOpen, setNotifOpen] = useState(false);
    const notifRef = useRef(null);
    const [bookings, setBookings] = useState([]);

    // Fetch driver bookings for notifications
    useEffect(() => {
        async function fetchBookings() {
            try {
                const data = await getDriverBookings();
                setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
            } catch (err) {
                console.error("Failed to fetch bookings:", err);
            }
        }
        fetchBookings();
        // Refresh every 30 seconds
        const interval = setInterval(fetchBookings, 30000);
        return () => clearInterval(interval);
    }, []);

    // Generate driver-specific notifications from bookings
    const notifications = useMemo(() => {
        const notifs = [];

        // Pending bookings (not yet loaded)
        const pending = bookings.filter(b => !b.loadingConfirmed && b.status !== "completed");
        pending.forEach(booking => {
            notifs.push({
                id: `pending-${booking._id}`,
                title: "New Cargo Assignment",
                message: `${booking.cargoDetails} from ${booking.pickupLocation} to ${booking.destination}`,
                time: getTimeAgo(booking.createdAt),
                read: false,
                type: "info",
                booking
            });
        });

        // In-transit bookings (loaded but not unloaded)
        const inTransit = bookings.filter(b => b.loadingConfirmed && !b.unloadingConfirmed);
        inTransit.forEach(booking => {
            notifs.push({
                id: `transit-${booking._id}`,
                title: "Cargo In Transit",
                message: `Delivering ${booking.cargoDetails} to ${booking.destination}`,
                time: getTimeAgo(booking.updatedAt),
                read: false,
                type: "success",
                booking
            });
        });

        // Accepted bookings (status accepted but not loaded)
        const accepted = bookings.filter(b => b.status === "accepted" && !b.loadingConfirmed);
        accepted.forEach(booking => {
            notifs.push({
                id: `accepted-${booking._id}`,
                title: "Ready for Loading",
                message: `${booking.cargoDetails} - Customer: ${booking.customer?.name || "N/A"}`,
                time: getTimeAgo(booking.updatedAt),
                read: false,
                type: "alert",
                booking
            });
        });

        return notifs.slice(0, 10); // Limit to 10 most recent
    }, [bookings]);

    const unreadCount = notifications.filter(n => !n.read).length;

    function getTimeAgo(dateString) {
        if (!dateString) return "Recently";
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    }

    function markRead(id) {
        // In a real app, this would update the backend
        // For now, we'll just close the dropdown
        setNotifOpen(false);
    }

    function markAllRead() {
        // In a real app, this would update the backend
        setNotifOpen(false);
    }

    useEffect(() => {
        function onDocClick(e) {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);

    const handleLogout = () => {
        logout();
        navigate(ROUTES.HOME);
    };

    const isDashboard = location.pathname === ROUTES.DRIVER || location.pathname === `${ROUTES.DRIVER}/`;
    const isCargo = location.pathname.includes("cargo");

    return (
        <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#081220]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10 shadow-sm dark:shadow-[#1E40AF]/5 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Logo */}
                    <Link to={ROUTES.HOME} className="flex items-center gap-3 group">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] shadow-lg shadow-[#14B8A6]/20 transition-transform group-hover:scale-105">
                            <Truck className="h-5 w-5 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Dry Cargo <span className="text-[#14B8A6]">TMS</span>
                        </span>
                    </Link>

                    {/* Nav links */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link
                            to={ROUTES.DRIVER}
                            className={`font-semibold flex items-center gap-2 pb-1 transition-colors ${isDashboard
                                ? "text-gray-900 dark:text-white border-b-2 border-[#14B8A6]"
                                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-2 border-transparent"
                                }`}
                        >
                            <Navigation className="w-4 h-4" /> Dashboard
                        </Link>
                        <Link
                            to={`${ROUTES.DRIVER}?tab=cargo`}
                            className={`font-semibold flex items-center gap-2 pb-1 transition-colors ${isCargo
                                ? "text-gray-900 dark:text-white border-b-2 border-[#14B8A6]"
                                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-2 border-transparent"
                                }`}
                        >
                            <Package className="w-4 h-4" /> Assigned Cargo
                        </Link>
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-4">
                        {/* Language Selector */}
                        <LanguageSelector />

                        {/* Theme toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5"
                            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                        >
                            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </button>

                        {/* Notifications */}
                        <div ref={notifRef} className="relative">
                            <button
                                onClick={() => setNotifOpen(!notifOpen)}
                                className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5 relative"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            <AnimatePresence>
                                {notifOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        className="absolute right-0 top-full z-50 mt-2 w-96 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">
                                                My Deliveries
                                            </span>
                                            <button
                                                type="button"
                                                onClick={markAllRead}
                                                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                            >
                                                Clear all
                                            </button>
                                        </div>
                                        <ul className="max-h-96 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <li className="px-4 py-8 text-center">
                                                    <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No active deliveries</p>
                                                </li>
                                            ) : (
                                                notifications.map((n) => (
                                                    <li key={n.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => markRead(n.id)}
                                                            className={`w-full px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700 ${n.type === "info" ? "border-l-4 border-blue-500 bg-blue-50/50 dark:bg-blue-500/5" :
                                                                n.type === "success" ? "border-l-4 border-green-500 bg-green-50/50 dark:bg-green-500/5" :
                                                                    "border-l-4 border-amber-500 bg-amber-50/50 dark:bg-amber-500/5"
                                                                }`}
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-semibold text-gray-800 dark:text-white">
                                                                        {n.title}
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                                                                        {n.message}
                                                                    </p>
                                                                    {n.booking?.customer && (
                                                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                                            Customer: {n.booking.customer.name}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${n.type === "info" ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300" :
                                                                    n.type === "success" ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300" :
                                                                        "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                                                    }`}>
                                                                    {n.type === "info" ? "New" : n.type === "success" ? "Active" : "Pending"}
                                                                </span>
                                                            </div>
                                                            <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500">{n.time}</p>
                                                        </button>
                                                    </li>
                                                ))
                                            )}
                                        </ul>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="h-8 w-px bg-gray-200 dark:bg-white/10 hidden sm:block" />

                        {/* User identity + logout */}
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex flex-col items-end">
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</span>
                                <span className="text-[10px] uppercase tracking-wider text-[#14B8A6] font-bold bg-[#14B8A6]/10 px-2 py-0.5 rounded-full">
                                    Driver
                                </span>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#1E40AF] to-[#8B5CF6] flex items-center justify-center text-white font-bold shadow-md border border-white/10">
                                {user?.name?.charAt(0).toUpperCase() || <UserIcon className="w-5 h-5" />}
                            </div>
                            <button
                                onClick={handleLogout}
                                className="ml-2 p-2 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-400/10"
                                aria-label="Log out"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
