import { motion } from "framer-motion";
import {
    Activity,
    CheckCircle,
    Clock,
    Package,
    Radio,
    RefreshCw,
    Truck,
    TrendingUp,
    Zap,
    Shield,
    Wifi
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useRef } from "react";

import { useAuth } from "@/hooks/useAuth";
import { getRFIDLogs } from "@/services/rfid.service";
import {
    connectSocket,
    getSocketStatus,
    getSocketUrl,
    updateSocketAuth,
} from "@/services/socket";
import { RFID_EVENT_SCAN } from "@/services/rfidEventManager";
import {
    subscribeToRFID,
    subscribeToHeartbeat,
    startHeartbeatMonitor,
    stopHeartbeatMonitor,
} from "@/services/rfidEventManager";
import { getAllTrucks } from "@/services/truck.service";
import { getAllBookings, acceptBooking } from "@/services/booking.service";
import { ROLES } from "@/utils/constants";
import {
    normalizeRfidSocketPayload,
    getRfidDisplayStatus,
    getRfidTruckLabel,
} from "@/utils/rfidLiveLog";
import { CargoVerificationReviews } from "@/components/employee/CargoVerificationReviews";
import { useRealtimeEvents, REALTIME_EVENTS } from "@/context/RealtimeProvider";

function formatDate(dateValue) {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (Number.isNaN(date.valueOf())) return "N/A";
    return date.toLocaleString();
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

export function EmployeeDashboard() {
    const { user, token, authReady } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [trucks, setTrucks] = useState([]);
    const [logs, setLogs] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingMessage, setBookingMessage] = useState("");

    // Real-time connection status
    const [socketStatus, setSocketStatus] = useState("disconnected");
    const [lastHeartbeatTime, setLastHeartbeatTime] = useState(null);
    const [rfidRefreshing, setRfidRefreshing] = useState(false);
    const [debugLastRfid, setDebugLastRfid] = useState(null);
    const [debugLastEventAt, setDebugLastEventAt] = useState(null);

    // Refs to prevent duplicate subscriptions
    const rfidUnsubscribeRef = useRef(null);
    const heartbeatUnsubscribeRef = useRef(null);
    const statusIntervalRef = useRef(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [truckData, logData, bookingData] = await Promise.all([
                getAllTrucks(),
                getRFIDLogs(),
                getAllBookings(),
            ]);
            setTrucks(truckData || []);
            setLogs(logData || []);
            setBookings(bookingData || []);
        } catch (err) {
            setError(err.message || "Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchRfidLogs = useCallback(async () => {
        setRfidRefreshing(true);
        setError("");
        try {
            const logData = await getRFIDLogs();
            setLogs(logData || []);
        } catch (err) {
            setError(err.message || "Failed to refresh RFID logs");
        } finally {
            setRfidRefreshing(false);
        }
    }, []);

    // Initial data load
    useEffect(() => {
        const timer = setTimeout(() => {
            void loadData();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadData]);

    // Real-time updates for bookings
    useRealtimeEvents({
        [REALTIME_EVENTS.BOOKING_CREATED]: (data) => {
            console.log('[Employee] Booking created:', data);
            if (data?.booking) {
                setBookings(prev => [data.booking, ...prev]);
            }
        },
        [REALTIME_EVENTS.BOOKING_ACCEPTED]: (data) => {
            console.log('[Employee] Booking accepted:', data);
            if (data?.booking) {
                setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
        },
        [REALTIME_EVENTS.BOOKING_STATUS_CHANGED]: (data) => {
            console.log('[Employee] Booking status changed:', data);
            if (data?.booking) {
                setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
        },
        [REALTIME_EVENTS.LOADING_CONFIRMED]: (data) => {
            console.log('[Employee] Loading confirmed:', data);
            if (data?.booking) {
                setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
        },
        [REALTIME_EVENTS.UNLOADING_CONFIRMED]: (data) => {
            console.log('[Employee] Unloading confirmed:', data);
            if (data?.booking) {
                setBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
        },
    }, []);

    const applyLiveRfidPayload = useCallback((payload) => {
        console.log("[Employee Dashboard] 📡 RFID EVENT HANDLER CALLED", payload);

        const normalized = normalizeRfidSocketPayload(payload);
        if (!normalized) {
            console.warn("[Employee Dashboard] Invalid RFID payload", payload);
            return;
        }

        const gateType =
            typeof normalized.gateType === "string" ? normalized.gateType : "entry";
        const displayStatus = getRfidDisplayStatus(normalized);
        const nextStatus = gateType === "exit" ? "in-transit" : "available";
        const truckLabel = getRfidTruckLabel(normalized);

        setDebugLastRfid({ truckId: truckLabel, status: displayStatus });
        setDebugLastEventAt(new Date().toISOString());

        console.log("[Employee Dashboard] State update:", {
            logId: normalized._id,
            gateType,
            displayStatus,
            truckId: truckLabel,
        });

        const logForList = {
            ...normalized,
            gateType,
            displayStatus,
        };

        const truckRef = logForList.truck;
        if (!truckRef || typeof truckRef !== "object") {
            if (truckLabel && truckLabel !== "Unknown") {
                logForList.truck = {
                    truckNumber: truckLabel,
                    status: nextStatus,
                };
            }
        }

        setLogs((prevLogs) => {
            const id = logForList._id != null ? String(logForList._id) : "";
            if (
                id &&
                !id.startsWith("live-") &&
                prevLogs.some((l) => String(l._id) === id)
            ) {
                console.log("[Employee Dashboard] Duplicate log skipped:", id);
                return prevLogs;
            }
            console.log("[Employee Dashboard] ✅ Prepend log, count:", prevLogs.length + 1);
            return [logForList, ...prevLogs];
        });

        // Update truck status
        const mergedTruck = logForList.truck;
        if (mergedTruck && typeof mergedTruck === "object" && mergedTruck._id != null) {
            const tid = String(mergedTruck._id);
            console.log("[Employee Dashboard] Updating truck by ID:", tid);

            setTrucks((prevTrucks) =>
                prevTrucks.map((t) => {
                    if (String(t._id) !== tid) return t;
                    console.log("[Employee Dashboard] Truck updated:", { old: t.status, new: mergedTruck.status });
                    return {
                        ...t,
                        ...mergedTruck,
                        status: mergedTruck.status ?? t.status,
                        truckNumber: mergedTruck.truckNumber ?? t.truckNumber,
                        capacity: mergedTruck.capacity ?? t.capacity,
                    };
                })
            );
            return;
        }

        const truckNumber =
            mergedTruck && typeof mergedTruck === "object"
                ? mergedTruck.truckNumber
                : payload?.truckId != null
                    ? String(payload.truckId)
                    : truckLabel;

        if (truckNumber && truckNumber !== "Unknown") {
            setTrucks((prevTrucks) =>
                prevTrucks.map((t) => {
                    if (t.truckNumber !== truckNumber) return t;
                    return { ...t, status: nextStatus };
                }),
            );
        }
    }, []);

    // Socket connection and RFID subscription
    useEffect(() => {
        if (!authReady || user?.role !== ROLES.EMPLOYEE || !token) {
            console.log("[Employee Dashboard] Socket setup skipped", {
                authReady,
                role: user?.role,
                hasToken: Boolean(token),
            });
            return;
        }

        console.log("[Employee Dashboard] 🚀 Initializing socket →", getSocketUrl());

        connectSocket(token);

        rfidUnsubscribeRef.current = subscribeToRFID(applyLiveRfidPayload);

        // Subscribe to heartbeat (ONCE)
        heartbeatUnsubscribeRef.current = subscribeToHeartbeat((data) => {
            setLastHeartbeatTime(Date.now());
            console.log("[Employee Dashboard] 💓 Heartbeat received:", data);
        });

        // Start heartbeat monitor
        startHeartbeatMonitor(() => {
            console.error("[Employee Dashboard] ⚠️ Heartbeat timeout - connection may be dead");
            setSocketStatus("dead");
        });

        // Update status periodically
        statusIntervalRef.current = setInterval(() => {
            setSocketStatus(getSocketStatus());
        }, 1000);

        // Cleanup function
        return () => {
            console.log("[Employee Dashboard] 🧹 Cleaning up socket subscriptions");

            if (rfidUnsubscribeRef.current) {
                rfidUnsubscribeRef.current();
                rfidUnsubscribeRef.current = null;
            }

            if (heartbeatUnsubscribeRef.current) {
                heartbeatUnsubscribeRef.current();
                heartbeatUnsubscribeRef.current = null;
            }

            stopHeartbeatMonitor();

            if (statusIntervalRef.current) {
                clearInterval(statusIntervalRef.current);
                statusIntervalRef.current = null;
            }

            // Keep socket alive across navigations; AuthProvider logout disconnects globally
        };
    }, [authReady, user?.role, token, applyLiveRfidPayload]);

    useEffect(() => {
        function onSessionUpdated() {
            const t = token || null;
            if (user?.role === ROLES.EMPLOYEE && t) {
                updateSocketAuth(t);
            }
        }
        window.addEventListener("auth:session-updated", onSessionUpdated);
        return () => window.removeEventListener("auth:session-updated", onSessionUpdated);
    }, [user?.role, token]);

    const displayLogs = useMemo(() => logs, [logs]);
    const pendingBookings = useMemo(() => bookings.filter((b) => b.status === "pending"), [bookings]);
    const acceptedBookingsCount = useMemo(() => bookings.filter((b) => b.status === "accepted").length, [bookings]);
    const inYardTrucksCount = useMemo(() => trucks.filter((t) => t.status === "in-yard").length, [trucks]);

    async function handleAcceptBooking(bookingId) {
        setBookingMessage("");
        try {
            await acceptBooking(bookingId);
            setBookingMessage("Booking accepted successfully!");
            setTimeout(() => setBookingMessage(""), 5000);
            await loadData();
        } catch (err) {
            setError(err.message || "Failed to accept booking");
        }
    }

    // Connection status helpers
    const getStatusColor = () => {
        if (socketStatus === "connected") return "bg-green-500";
        if (socketStatus === "connecting") return "bg-yellow-500";
        return "bg-red-500";
    };

    const getStatusText = () => {
        if (socketStatus === "connected") return "LIVE";
        if (socketStatus === "connecting") return "CONNECTING";
        if (socketStatus === "dead") return "DEAD";
        return "OFFLINE";
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#060d1a]">
            {/* ═══ HERO HEADER SECTION ═══ */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-teal-50 px-4 py-16 dark:from-[#0a1628] dark:via-[#081220] dark:to-[#0a1f1c] md:py-20"
            >
                {/* Animated grid overlay */}
                <div
                    className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(30,64,175,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,64,175,0.5) 1px, transparent 1px)",
                        backgroundSize: "40px 40px",
                    }}
                />

                {/* Floating glow orbs */}
                <motion.div
                    className="pointer-events-none absolute left-[10%] top-[20%] h-64 w-64 rounded-full bg-blue-400/20 blur-3xl dark:bg-blue-500/10"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity }}
                />
                <motion.div
                    className="pointer-events-none absolute right-[15%] bottom-[10%] h-48 w-48 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/10"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 10, repeat: Infinity, delay: 1 }}
                />

                <div className="relative mx-auto max-w-7xl">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-center font-display text-3xl font-extrabold text-gray-900 dark:text-white md:text-4xl lg:text-5xl"
                    >
                        RFID Operations Control Center
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mx-auto mt-4 max-w-3xl text-center text-base text-gray-600 dark:text-gray-300 md:text-lg"
                    >
                        Monitor onboarding operations, RFID synchronization, cargo verification, and live transport activity in real time.
                    </motion.p>

                    {/* Operational badges */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex flex-wrap items-center justify-center gap-3"
                    >
                        <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 dark:border-blue-500/20 dark:bg-blue-500/10">
                            <Radio className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">RFID Active</span>
                        </div>

                        {/* Live Connection Status Badge */}
                        <div className={`flex items-center gap-2 rounded-full border px-4 py-2 ${socketStatus === 'connected'
                            ? 'border-green-200 bg-green-50 dark:border-green-500/20 dark:bg-green-500/10'
                            : 'border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10'
                            }`}>
                            <div className={`h-2 w-2 rounded-full ${socketStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                                }`} />
                            <span className={`text-sm font-semibold ${socketStatus === 'connected'
                                ? 'text-green-700 dark:text-green-300'
                                : 'text-red-700 dark:text-red-300'
                                }`}>
                                {getStatusText()}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 dark:border-purple-500/20 dark:bg-purple-500/10">
                            <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">Truck Verification</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 dark:border-teal-500/20 dark:bg-teal-500/10">
                            <Zap className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                            <span className="text-sm font-semibold text-teal-700 dark:text-teal-300">Operations Online</span>
                        </div>
                    </motion.div>
                </div>
            </motion.section>

            {/* ═══ MAIN CONTENT ═══ */}
            <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-8">
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-center dark:border-blue-500/20 dark:bg-blue-500/10"
                    >
                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600 dark:border-blue-800 dark:border-t-blue-400" />
                        <p className="mt-4 text-sm font-medium text-blue-700 dark:text-blue-300">Loading operations data…</p>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-500/20 dark:bg-red-500/10"
                    >
                        <p className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p>
                    </motion.div>
                )}

                {bookingMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-500/20 dark:bg-green-500/10"
                    >
                        <p className="text-sm font-semibold text-green-700 dark:text-green-300">{bookingMessage}</p>
                    </motion.div>
                )}

                {!loading && !error && (
                    <div className="space-y-8">
                        {/* ═══ ANALYTICS OVERVIEW ═══ */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            {/* Pending Bookings Card */}
                            <motion.div
                                whileHover={{ y: -4, scale: 1.02 }}
                                className="group relative overflow-hidden rounded-2xl border border-blue-200 bg-white p-6 shadow-lg shadow-blue-900/5 transition-all dark:border-blue-500/20 dark:bg-[#0d1b2e]/80"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                <div className="relative">
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/20">
                                            <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <TrendingUp className="h-5 w-5 text-blue-500 opacity-50" />
                                    </div>
                                    <motion.h3
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.3, type: "spring" }}
                                        className="mt-4 text-3xl font-bold text-gray-900 dark:text-white"
                                    >
                                        {pendingBookings.length}
                                    </motion.h3>
                                    <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                                        Pending Bookings
                                    </p>
                                </div>
                            </motion.div>

                            {/* Approved Bookings Card */}
                            <motion.div
                                whileHover={{ y: -4, scale: 1.02 }}
                                className="group relative overflow-hidden rounded-2xl border border-green-200 bg-white p-6 shadow-lg shadow-green-900/5 transition-all dark:border-green-500/20 dark:bg-[#0d1b2e]/80"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                <div className="relative">
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 dark:bg-green-500/20">
                                            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                                        </div>
                                        <TrendingUp className="h-5 w-5 text-green-500 opacity-50" />
                                    </div>
                                    <motion.h3
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.4, type: "spring" }}
                                        className="mt-4 text-3xl font-bold text-gray-900 dark:text-white"
                                    >
                                        {acceptedBookingsCount}
                                    </motion.h3>
                                    <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                                        Approved Bookings
                                    </p>
                                </div>
                            </motion.div>

                            {/* Trucks In Yard Card */}
                            <motion.div
                                whileHover={{ y: -4, scale: 1.02 }}
                                className="group relative overflow-hidden rounded-2xl border border-purple-200 bg-white p-6 shadow-lg shadow-purple-900/5 transition-all dark:border-purple-500/20 dark:bg-[#0d1b2e]/80"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                <div className="relative">
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-500/20">
                                            <Truck className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <TrendingUp className="h-5 w-5 text-purple-500 opacity-50" />
                                    </div>
                                    <motion.h3
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.5, type: "spring" }}
                                        className="mt-4 text-3xl font-bold text-gray-900 dark:text-white"
                                    >
                                        {inYardTrucksCount}
                                    </motion.h3>
                                    <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                                        Trucks In Yard
                                    </p>
                                </div>
                            </motion.div>

                            {/* Total RFID Scans Card */}
                            <motion.div
                                whileHover={{ y: -4, scale: 1.02 }}
                                className="group relative overflow-hidden rounded-2xl border border-teal-200 bg-white p-6 shadow-lg shadow-teal-900/5 transition-all dark:border-teal-500/20 dark:bg-[#0d1b2e]/80"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                                <div className="relative">
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-500/20">
                                            <Activity className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                                        </div>
                                        <TrendingUp className="h-5 w-5 text-teal-500 opacity-50" />
                                    </div>
                                    <motion.h3
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.6, type: "spring" }}
                                        className="mt-4 text-3xl font-bold text-gray-900 dark:text-white"
                                    >
                                        {logs.length}
                                    </motion.h3>
                                    <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                                        Total RFID Scans
                                    </p>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* ═══ PENDING BOOKINGS SECTION ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Pending Bookings
                                </h2>
                                <div className="flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 dark:bg-blue-500/20">
                                    <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                                        {pendingBookings.length} Awaiting Approval
                                    </span>
                                </div>
                            </div>

                            {pendingBookings.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-[#0d1b2e]/80"
                                >
                                    <Package className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
                                    <p className="mt-4 text-lg font-semibold text-gray-500 dark:text-gray-400">
                                        No pending bookings at the moment
                                    </p>
                                    <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
                                        All bookings have been processed
                                    </p>
                                </motion.div>
                            ) : (
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {pendingBookings.map((booking, index) => (
                                        <motion.div
                                            key={booking._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.1 * index }}
                                            whileHover={{ y: -4, scale: 1.02 }}
                                            className="group relative overflow-hidden rounded-2xl border border-blue-200 bg-white p-6 shadow-lg shadow-blue-900/5 transition-all dark:border-blue-500/20 dark:bg-[#0d1b2e]/80"
                                        >
                                            {/* Glow effect on hover */}
                                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                                            <div className="relative space-y-4">
                                                {/* Header */}
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                                            {booking.customer?.fullName || "Unknown Customer"}
                                                        </h3>
                                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                            {booking.customer?.email || "No email"}
                                                        </p>
                                                    </div>
                                                    <div className="rounded-full bg-yellow-100 p-2 dark:bg-yellow-500/20">
                                                        <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                                    </div>
                                                </div>

                                                {/* Booking details */}
                                                <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-700">
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-500 dark:text-gray-400">Cargo Details:</span>
                                                        <span className="font-semibold text-gray-900 dark:text-white">
                                                            {booking.cargoDetails || "Not specified"}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-500 dark:text-gray-400">Pickup Location:</span>
                                                        <span className="font-semibold text-gray-900 dark:text-white">
                                                            {booking.pickupLocation || "Not specified"}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-500 dark:text-gray-400">Destination:</span>
                                                        <span className="font-semibold text-gray-900 dark:text-white">
                                                            {booking.destination || "Not specified"}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-500 dark:text-gray-400">Scheduled:</span>
                                                        <span className="font-semibold text-gray-900 dark:text-white">
                                                            {formatDateTime(booking.reservationDateTime)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Action button */}
                                                <button
                                                    onClick={() => handleAcceptBooking(booking._id)}
                                                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:shadow-blue-500/40 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700"
                                                >
                                                    Accept Booking
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.section>

                        {/* ═══ LIVE RFID ACTIVITY SECTION ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Live RFID Activity
                                </h2>
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => void fetchRfidLogs()}
                                        disabled={rfidRefreshing}
                                        className="group inline-flex items-center gap-2 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-500 hover:to-blue-600 hover:shadow-blue-500/50 disabled:cursor-not-allowed disabled:opacity-60 dark:from-blue-600 dark:to-blue-800"
                                    >
                                        <RefreshCw
                                            className={`h-4 w-4 ${rfidRefreshing ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`}
                                        />
                                        {rfidRefreshing ? "Refreshing…" : "Refresh RFID Logs"}
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`h-3 w-3 rounded-full ${socketStatus === "connected" ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
                                        />
                                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                                            {socketStatus === "connected"
                                                ? "Real-time Updates Active"
                                                : "Connection Lost"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-white/90 shadow-xl backdrop-blur-md dark:border-blue-500/25 dark:bg-[#0d1b2e]/80"
                            >
                                {/* Animated background pattern */}
                                <div
                                    className="absolute inset-0 opacity-[0.02] dark:opacity-[0.03]"
                                    style={{
                                        backgroundImage:
                                            "linear-gradient(rgba(20,184,166,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(20,184,166,0.5) 1px, transparent 1px)",
                                        backgroundSize: "20px 20px",
                                    }}
                                />

                                {/* Header */}
                                <div className="relative border-b border-blue-200/80 bg-gradient-to-r from-blue-50/90 to-slate-50 px-6 py-4 dark:border-blue-500/20 dark:from-blue-500/10 dark:to-[#0a1628]/80">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 shadow-inner dark:bg-blue-500/20">
                                                <Radio className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                                    RFID Scan Log
                                                </h3>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Newest scans on top · live via Socket.IO
                                                </p>
                                            </div>
                                        </div>
                                        <div className="rounded-full bg-blue-100 px-4 py-2 dark:bg-blue-500/20">
                                            <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                                                {logs.length} Total Scans
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Log entries */}
                                <div className="relative max-h-[600px] overflow-y-auto">
                                    {displayLogs.length === 0 ? (
                                        <div className="p-12 text-center">
                                            <Activity className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
                                            <p className="mt-4 text-lg font-semibold text-gray-500 dark:text-gray-400">
                                                No RFID scans yet
                                            </p>
                                            <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
                                                Waiting for truck RFID activity...
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                                            {displayLogs.map((log, index) => {
                                                const displayStatus =
                                                    log.displayStatus ||
                                                    (log.gateType === "exit" ? "EXITED" : "ENTERED");
                                                const isEntered = displayStatus === "ENTERED";
                                                const truckNumber = getRfidTruckLabel(log);
                                                const isNewest = index === 0;

                                                return (
                                                    <motion.div
                                                        key={log._id || `${truckNumber}-${index}`}
                                                        initial={{ opacity: 0, x: -24, scale: 0.98 }}
                                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                                        transition={{ delay: Math.min(0.05 * index, 0.3) }}
                                                        className={`group relative px-6 py-4 transition-colors hover:bg-blue-50/50 dark:hover:bg-[#0a1628]/60 ${isNewest
                                                            ? isEntered
                                                                ? "bg-green-500/[0.04] shadow-[inset_0_0_40px_rgba(34,197,94,0.08)]"
                                                                : "bg-orange-500/[0.04] shadow-[inset_0_0_40px_rgba(249,115,22,0.08)]"
                                                            : ""
                                                            }`}
                                                    >
                                                        <div
                                                            className={`absolute left-0 top-0 h-full w-1 ${isEntered
                                                                ? "bg-gradient-to-b from-green-400 to-emerald-600"
                                                                : "bg-gradient-to-b from-orange-500 to-red-600"
                                                                }`}
                                                        />

                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-4">
                                                                <div
                                                                    className={`relative flex h-12 w-12 items-center justify-center rounded-xl ${isEntered
                                                                        ? "bg-green-100 dark:bg-green-500/20"
                                                                        : "bg-orange-100 dark:bg-orange-500/20"
                                                                        } ${isNewest && isEntered ? "animate-pulse ring-2 ring-green-400/50" : ""}`}
                                                                >
                                                                    <Truck
                                                                        className={`h-6 w-6 ${isEntered
                                                                            ? "text-green-600 dark:text-green-400"
                                                                            : "text-orange-600 dark:text-orange-400"
                                                                            }`}
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                                            {truckNumber}
                                                                        </span>
                                                                        <span
                                                                            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${isEntered
                                                                                ? "bg-green-100 text-green-700 shadow-sm shadow-green-500/20 dark:bg-green-500/20 dark:text-green-300"
                                                                                : "bg-orange-100 text-orange-700 shadow-sm shadow-orange-500/20 dark:bg-orange-500/20 dark:text-orange-300"
                                                                                }`}
                                                                        >
                                                                            {displayStatus}
                                                                        </span>
                                                                    </div>
                                                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                                                        {formatDate(
                                                                            log.scannedAt ||
                                                                            log.timestamp ||
                                                                            log.createdAt,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                <div
                                                                    className={`h-2.5 w-2.5 rounded-full ${isEntered ? "bg-green-500" : "bg-orange-500"
                                                                        } ${isNewest ? "animate-pulse" : ""}`}
                                                                />
                                                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                                                    {log.truck?.status || "—"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </motion.section>

                        {/* ═══ CARGO VERIFICATION REVIEWS ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <CargoVerificationReviews />
                        </motion.section>

                        {/* ═══ SYSTEM STATUS PANEL ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="space-y-4"
                        >
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                System Status
                            </h2>

                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                {/* RFID System Status */}
                                <motion.div
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    className="rounded-2xl border border-green-200 bg-white p-6 shadow-lg dark:border-green-500/20 dark:bg-[#0d1b2e]/80"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 dark:bg-green-500/20">
                                            <Radio className="h-6 w-6 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                RFID System
                                            </p>
                                            <p className="text-lg font-bold text-green-600 dark:text-green-400">
                                                ACTIVE
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* COM11 Port Status */}
                                <motion.div
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    className="rounded-2xl border border-blue-200 bg-white p-6 shadow-lg dark:border-blue-500/20 dark:bg-[#0d1b2e]/80"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/20">
                                            <Zap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                COM11 Port
                                            </p>
                                            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                CONNECTED
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Socket Status */}
                                <motion.div
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    className={`rounded-2xl border p-6 shadow-lg ${socketStatus === 'connected'
                                        ? 'border-green-200 bg-white dark:border-green-500/20 dark:bg-[#0d1b2e]/80'
                                        : 'border-red-200 bg-white dark:border-red-500/20 dark:bg-[#0d1b2e]/80'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${socketStatus === 'connected'
                                            ? 'bg-green-100 dark:bg-green-500/20'
                                            : 'bg-red-100 dark:bg-red-500/20'
                                            }`}>
                                            <Wifi className={`h-6 w-6 ${socketStatus === 'connected'
                                                ? 'text-green-600 dark:text-green-400'
                                                : 'text-red-600 dark:text-red-400'
                                                }`} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                Socket Status
                                            </p>
                                            <p className={`text-lg font-bold ${socketStatus === 'connected'
                                                ? 'text-green-600 dark:text-green-400'
                                                : 'text-red-600 dark:text-red-400'
                                                }`}>
                                                {getStatusText()}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Operations Status */}
                                <motion.div
                                    whileHover={{ y: -2, scale: 1.02 }}
                                    className="rounded-2xl border border-teal-200 bg-white p-6 shadow-lg dark:border-teal-500/20 dark:bg-[#0d1b2e]/80"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-500/20">
                                            <Activity className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                                Operations
                                            </p>
                                            <p className="text-lg font-bold text-teal-600 dark:text-teal-400">
                                                ONLINE
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>

                            {/* Debug Info (optional - can be hidden in production) */}
                            {lastHeartbeatTime && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-[#0a1628]/50"
                                >
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Last heartbeat: {new Date(lastHeartbeatTime).toLocaleTimeString()}
                                    </p>
                                </motion.div>
                            )}
                        </motion.section>
                    </div>
                )}
            </div>
        </div>
    );
}
