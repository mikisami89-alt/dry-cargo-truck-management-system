import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Truck,
    Users,
    Package,
    Activity,
    Radio,
    Shield,
    TrendingUp,
    UserPlus,
    Settings,
    Trash2,
    CheckCircle,
    Clock,
    AlertCircle,
    X,
    Loader2,
    ChevronRight,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import {
    assignDriverToTruck,
    createDriver,
    createEmployee,
    getAllUsers,
    getDashboardStats,
    getRecentBookings,
    deleteUser,
    deleteTruck,
} from "@/services/admin.service";
import { createTruck, getAllTrucks } from "@/services/truck.service";
import { AdminNavbar } from "@/components/layout/AdminNavbar";
import { useRealtimeEvents, REALTIME_EVENTS } from "@/context/RealtimeProvider";

const INITIAL_STAFF_FORM = { name: "", email: "", password: "" };
const INITIAL_TRUCK_FORM = {
    truckNumber: "",
    capacity: "",
    ownershipType: "company",
    driver: "",
};

function formatDate(dateValue) {
    if (!dateValue) return "N/A";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.valueOf())) return "N/A";
    return parsed.toLocaleString();
}

export function AdminDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const [stats, setStats] = useState({});
    const [recentBookings, setRecentBookings] = useState([]);
    const [trucks, setTrucks] = useState([]);
    const [users, setUsers] = useState([]);

    const [driverForm, setDriverForm] = useState(INITIAL_STAFF_FORM);
    const [employeeForm, setEmployeeForm] = useState(INITIAL_STAFF_FORM);
    const [truckForm, setTruckForm] = useState(INITIAL_TRUCK_FORM);
    const [assignForm, setAssignForm] = useState({ truckId: "", driverId: "" });

    const [staffError, setStaffError] = useState("");
    const [staffMessage, setStaffMessage] = useState("");
    const [truckError, setTruckError] = useState("");
    const [truckMessage, setTruckMessage] = useState("");
    const [assignError, setAssignError] = useState("");
    const [assignMessage, setAssignMessage] = useState("");

    const [creatingDriver, setCreatingDriver] = useState(false);
    const [creatingEmployee, setCreatingEmployee] = useState(false);
    const [creatingTruck, setCreatingTruck] = useState(false);
    const [assigning, setAssigning] = useState(false);

    const [deleteModalContent, setDeleteModalContent] = useState(null);
    const [deleteSubmitting, setDeleteSubmitting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [deleteMessage, setDeleteMessage] = useState("");

    function promptDeleteUser(u) {
        const userType = u.role === "driver" ? "driver" : "employee";
        setDeleteModalContent({ id: u._id, type: userType, name: u.name });
        setDeleteError("");
        setDeleteMessage("");
    }

    function promptDeleteTruck(t) {
        setDeleteModalContent({ id: t._id, type: "truck", name: t.truckNumber });
        setDeleteError("");
        setDeleteMessage("");
    }

    async function executeDelete(e) {
        if (e && e.preventDefault) e.preventDefault();
        if (!deleteModalContent) return;
        setDeleteSubmitting(true);
        setDeleteError("");
        setDeleteMessage("");
        try {
            if (deleteModalContent.type === "driver" || deleteModalContent.type === "employee") {
                await deleteUser(deleteModalContent.id);
                const userTypeLabel = deleteModalContent.type.charAt(0).toUpperCase() + deleteModalContent.type.slice(1);
                setDeleteMessage(`${userTypeLabel} deleted successfully.`);
            } else {
                await deleteTruck(deleteModalContent.id);
                setDeleteMessage("Truck deleted successfully.");
            }
            setDeleteModalContent(null);
            await loadDashboard();
        } catch (err) {
            setDeleteError(err.response?.data?.message || err.message || "Failed to delete");
        } finally {
            setDeleteSubmitting(false);
        }
    }

    function closeDeleteModal() {
        setDeleteModalContent(null);
    }

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setPageError("");
        try {
            const [statsData, recentData, trucksData, usersData] = await Promise.all([
                getDashboardStats(),
                getRecentBookings(),
                getAllTrucks(),
                getAllUsers(),
            ]);
            setStats(statsData || {});
            setRecentBookings(recentData || []);
            setTrucks(trucksData || []);
            setUsers(usersData || []);
        } catch (err) {
            setPageError(err.message || "Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadDashboard();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadDashboard]);

    // Real-time updates for admin dashboard
    useRealtimeEvents({
        [REALTIME_EVENTS.BOOKING_CREATED]: (data) => {
            console.log('[Admin] Booking created:', data);
            if (data?.booking) {
                setRecentBookings(prev => [data.booking, ...prev].slice(0, 10));
            }
            // Reload stats to update counts
            loadDashboard();
        },
        [REALTIME_EVENTS.BOOKING_ACCEPTED]: (data) => {
            console.log('[Admin] Booking accepted:', data);
            if (data?.booking) {
                setRecentBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
            loadDashboard();
        },
        [REALTIME_EVENTS.BOOKING_STATUS_CHANGED]: (data) => {
            console.log('[Admin] Booking status changed:', data);
            if (data?.booking) {
                setRecentBookings(prev => prev.map(b => b._id === data.booking._id ? data.booking : b));
            }
            loadDashboard();
        },
        [REALTIME_EVENTS.TRUCK_CREATED]: (data) => {
            console.log('[Admin] Truck created:', data);
            if (data?.truck) {
                setTrucks(prev => [data.truck, ...prev]);
            }
            loadDashboard();
        },
        [REALTIME_EVENTS.TRUCK_UPDATED]: (data) => {
            console.log('[Admin] Truck updated:', data);
            if (data?.truck) {
                setTrucks(prev => prev.map(t => t._id === data.truck._id ? data.truck : t));
            }
        },
        [REALTIME_EVENTS.DRIVER_CREATED]: (data) => {
            console.log('[Admin] Driver created:', data);
            if (data?.driver) {
                setUsers(prev => [data.driver, ...prev]);
            }
            loadDashboard();
        },
        [REALTIME_EVENTS.EMPLOYEE_CREATED]: (data) => {
            console.log('[Admin] Employee created:', data);
            if (data?.employee) {
                setUsers(prev => [data.employee, ...prev]);
            }
            loadDashboard();
        },
    }, [loadDashboard]);

    const statCards = useMemo(
        () => [
            { title: "Total trucks", value: stats.totalTrucks ?? 0 },
            { title: "Available trucks", value: stats.availableTrucks ?? 0 },
            { title: "Total bookings", value: stats.totalBookings ?? 0 },
            { title: "Pending bookings", value: stats.pendingBookings ?? 0 },
            { title: "Completed bookings", value: stats.completedBookings ?? 0 },
            { title: "Total drivers", value: stats.totalDrivers ?? 0 },
            { title: "Total employees", value: stats.totalEmployees ?? 0 },
            { title: "Total customers", value: stats.totalCustomers ?? 0 },
        ],
        [stats]
    );

    const drivers = useMemo(() => users.filter((u) => u.role === "driver"), [users]);
    const employees = useMemo(() => users.filter((u) => u.role === "employee"), [users]);
    const companyTrucks = useMemo(
        () => trucks.filter((t) => t.ownershipType === "company"),
        [trucks]
    );

    async function handleCreateDriver(e) {
        e.preventDefault();
        setStaffError("");
        setStaffMessage("");
        setCreatingDriver(true);
        try {
            await createDriver(driverForm);
            setStaffMessage("Driver account created successfully.");
            setDriverForm(INITIAL_STAFF_FORM);
            await loadDashboard();
        } catch (err) {
            setStaffError(err.message || "Failed to create driver");
        } finally {
            setCreatingDriver(false);
        }
    }

    async function handleCreateEmployee(e) {
        e.preventDefault();
        setStaffError("");
        setStaffMessage("");
        setCreatingEmployee(true);
        try {
            await createEmployee(employeeForm);
            setStaffMessage("Employee account created successfully.");
            setEmployeeForm(INITIAL_STAFF_FORM);
            await loadDashboard();
        } catch (err) {
            setStaffError(err.message || "Failed to create employee");
        } finally {
            setCreatingEmployee(false);
        }
    }

    async function handleCreateTruck(e) {
        e.preventDefault();
        setTruckError("");
        setTruckMessage("");
        setCreatingTruck(true);
        try {
            const payload = {
                truckNumber: truckForm.truckNumber,
                capacity: Number(truckForm.capacity),
                ownershipType: truckForm.ownershipType,
                ...(truckForm.driver ? { driver: truckForm.driver } : {}),
            };
            await createTruck(payload);
            setTruckMessage("Truck created successfully.");
            setTruckForm(INITIAL_TRUCK_FORM);
            await loadDashboard();
        } catch (err) {
            setTruckError(err.message || "Failed to create truck");
        } finally {
            setCreatingTruck(false);
        }
    }

    async function handleAssignDriver(e) {
        e.preventDefault();
        setAssignError("");
        setAssignMessage("");
        setAssigning(true);
        try {
            await assignDriverToTruck(assignForm);
            setAssignMessage("Driver assigned to truck successfully.");
            setAssignForm({ truckId: "", driverId: "" });
            await loadDashboard();
        } catch (err) {
            setAssignError(err.message || "Failed to assign driver");
        } finally {
            setAssigning(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#060d1a] text-gray-900 dark:text-gray-100 transition-colors duration-300">
            {/* ═══ ADMIN NAVBAR ═══ */}
            <AdminNavbar />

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
                        Admin Operations Center
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mx-auto mt-4 max-w-3xl text-center text-base text-gray-600 dark:text-gray-300 md:text-lg"
                    >
                        Monitor RFID onboarding activity, fleet operations, drivers, employees, and logistics infrastructure in real time.
                    </motion.p>

                    {/* Operational badges */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mt-8 flex flex-wrap items-center justify-center gap-3"
                    >
                        <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 dark:border-blue-500/20 dark:bg-blue-500/10">
                            <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Admin Access</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 dark:border-green-500/20 dark:bg-green-500/10">
                            <Activity className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-semibold text-green-700 dark:text-green-300">System Online</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 dark:border-purple-500/20 dark:bg-purple-500/10">
                            <Radio className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">RFID Monitoring</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 dark:border-teal-500/20 dark:bg-teal-500/10">
                            <Settings className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                            <span className="text-sm font-semibold text-teal-700 dark:text-teal-300">Fleet Management</span>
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
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                        <p className="mt-4 text-sm font-medium text-blue-700 dark:text-blue-300">Loading dashboard data…</p>
                    </motion.div>
                )}

                {pageError && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-500/20 dark:bg-red-500/10"
                    >
                        <div className="flex items-center gap-3">
                            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                            <p className="text-sm font-semibold text-red-700 dark:text-red-300">{pageError}</p>
                        </div>
                    </motion.div>
                )}

                {deleteMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-500/20 dark:bg-green-500/10"
                    >
                        <div className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                            <p className="text-sm font-semibold text-green-700 dark:text-green-300">{deleteMessage}</p>
                        </div>
                    </motion.div>
                )}

                {!loading && !pageError && (
                    <div className="space-y-8">
                        {/* ═══ ANALYTICS OVERVIEW ═══ */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            {statCards.map((card, index) => {
                                const icons = [Truck, Truck, Package, Clock, CheckCircle, Users, Users, Radio];
                                const colors = [
                                    { border: "border-blue-200 dark:border-blue-500/20", bg: "bg-blue-100 dark:bg-blue-500/20", text: "text-blue-600 dark:text-blue-400", glow: "shadow-blue-900/5", hover: "from-blue-500/5" },
                                    { border: "border-green-200 dark:border-green-500/20", bg: "bg-green-100 dark:bg-green-500/20", text: "text-green-600 dark:text-green-400", glow: "shadow-green-900/5", hover: "from-green-500/5" },
                                    { border: "border-purple-200 dark:border-purple-500/20", bg: "bg-purple-100 dark:bg-purple-500/20", text: "text-purple-600 dark:text-purple-400", glow: "shadow-purple-900/5", hover: "from-purple-500/5" },
                                    { border: "border-amber-200 dark:border-amber-500/20", bg: "bg-amber-100 dark:bg-amber-500/20", text: "text-amber-600 dark:text-amber-400", glow: "shadow-amber-900/5", hover: "from-amber-500/5" },
                                    { border: "border-emerald-200 dark:border-emerald-500/20", bg: "bg-emerald-100 dark:bg-emerald-500/20", text: "text-emerald-600 dark:text-emerald-400", glow: "shadow-emerald-900/5", hover: "from-emerald-500/5" },
                                    { border: "border-cyan-200 dark:border-cyan-500/20", bg: "bg-cyan-100 dark:bg-cyan-500/20", text: "text-cyan-600 dark:text-cyan-400", glow: "shadow-cyan-900/5", hover: "from-cyan-500/5" },
                                    { border: "border-indigo-200 dark:border-indigo-500/20", bg: "bg-indigo-100 dark:bg-indigo-500/20", text: "text-indigo-600 dark:text-indigo-400", glow: "shadow-indigo-900/5", hover: "from-indigo-500/5" },
                                    { border: "border-teal-200 dark:border-teal-500/20", bg: "bg-teal-100 dark:bg-teal-500/20", text: "text-teal-600 dark:text-teal-400", glow: "shadow-teal-900/5", hover: "from-teal-500/5" },
                                ];
                                const Icon = icons[index] || Activity;
                                const colorScheme = colors[index] || colors[0];

                                return (
                                    <motion.div
                                        key={card.title}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.1 * index, type: "spring" }}
                                        whileHover={{ y: -4, scale: 1.02 }}
                                        className={`group relative overflow-hidden rounded-2xl border bg-white p-6 shadow-lg transition-all dark:bg-[#0d1b2e]/80 ${colorScheme.border} ${colorScheme.glow}`}
                                    >
                                        <div className={`absolute inset-0 bg-gradient-to-br ${colorScheme.hover} to-transparent opacity-0 transition-opacity group-hover:opacity-100`} />
                                        <div className="relative">
                                            <div className="flex items-center justify-between">
                                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorScheme.bg}`}>
                                                    <Icon className={`h-6 w-6 ${colorScheme.text}`} />
                                                </div>
                                                <TrendingUp className={`h-5 w-5 ${colorScheme.text} opacity-50`} />
                                            </div>
                                            <motion.h3
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
                                                className="mt-4 text-3xl font-bold text-gray-900 dark:text-white"
                                            >
                                                {card.value}
                                            </motion.h3>
                                            <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                                                {card.title}
                                            </p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>

                        {/* ═══ MANAGEMENT SECTIONS ═══ */}
                        <div className="grid gap-8 lg:grid-cols-2">
                            {/* ═══ MANAGE TRUCKS SECTION ═══ */}
                            <motion.section
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="space-y-6"
                            >
                                <div>
                                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                                        <Truck className="h-6 w-6 text-blue-500" />
                                        Manage Trucks
                                    </h2>
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        Create fleet entries and assign drivers to company-owned trucks.
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                    <form onSubmit={handleCreateTruck} className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Truck Number
                                            </label>
                                            <input
                                                type="text"
                                                value={truckForm.truckNumber}
                                                onChange={(e) => setTruckForm((p) => ({ ...p, truckNumber: e.target.value }))}
                                                required
                                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                                placeholder="e.g., DC-101"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Capacity (tons)
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={truckForm.capacity}
                                                onChange={(e) => setTruckForm((p) => ({ ...p, capacity: e.target.value }))}
                                                required
                                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                                placeholder="e.g., 20"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Ownership Type
                                            </label>
                                            <select
                                                value={truckForm.ownershipType}
                                                onChange={(e) =>
                                                    setTruckForm((p) => ({
                                                        ...p,
                                                        ownershipType: e.target.value,
                                                        driver: e.target.value === "company" ? "" : p.driver,
                                                    }))
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                            >
                                                <option value="company">Company</option>
                                                <option value="driver">Driver-owned</option>
                                            </select>
                                        </div>

                                        {truckForm.ownershipType === "driver" && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                            >
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Driver
                                                </label>
                                                <select
                                                    value={truckForm.driver}
                                                    onChange={(e) => setTruckForm((p) => ({ ...p, driver: e.target.value }))}
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                                >
                                                    <option value="">Select driver</option>
                                                    {drivers.map((driver) => (
                                                        <option key={driver._id} value={driver._id}>
                                                            {driver.name} ({driver.email})
                                                        </option>
                                                    ))}
                                                </select>
                                            </motion.div>
                                        )}

                                        <AnimatePresence>
                                            {truckError && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-500/20 dark:bg-red-500/10"
                                                >
                                                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                                                    <p className="text-sm text-red-700 dark:text-red-300">{truckError}</p>
                                                </motion.div>
                                            )}
                                            {truckMessage && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-500/20 dark:bg-green-500/10"
                                                >
                                                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                                    <p className="text-sm text-green-700 dark:text-green-300">{truckMessage}</p>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        <button
                                            type="submit"
                                            disabled={creatingTruck}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:from-blue-500 dark:to-blue-600"
                                        >
                                            {creatingTruck ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Creating truck…
                                                </>
                                            ) : (
                                                <>
                                                    <Truck className="h-4 w-4" />
                                                    Create Truck
                                                </>
                                            )}
                                        </button>
                                    </form>

                                    <div className="my-6 h-px bg-gray-200 dark:bg-gray-700" />

                                    <div className="space-y-4">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                            Assign Driver to Company Truck
                                        </h3>
                                        <form onSubmit={handleAssignDriver} className="space-y-4">
                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Truck
                                                </label>
                                                <select
                                                    value={assignForm.truckId}
                                                    onChange={(e) => setAssignForm((p) => ({ ...p, truckId: e.target.value }))}
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                                >
                                                    <option value="">Select truck</option>
                                                    {companyTrucks.map((truck) => (
                                                        <option key={truck._id} value={truck._id}>
                                                            {truck.truckNumber} ({truck.capacity} tons)
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Driver
                                                </label>
                                                <select
                                                    value={assignForm.driverId}
                                                    onChange={(e) => setAssignForm((p) => ({ ...p, driverId: e.target.value }))}
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-blue-400"
                                                >
                                                    <option value="">Select driver</option>
                                                    {drivers.map((driver) => (
                                                        <option key={driver._id} value={driver._id}>
                                                            {driver.name} ({driver.email})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <AnimatePresence>
                                                {assignError && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -10 }}
                                                        className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-500/20 dark:bg-red-500/10"
                                                    >
                                                        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                                                        <p className="text-sm text-red-700 dark:text-red-300">{assignError}</p>
                                                    </motion.div>
                                                )}
                                                {assignMessage && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -10 }}
                                                        className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-500/20 dark:bg-green-500/10"
                                                    >
                                                        <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                                        <p className="text-sm text-green-700 dark:text-green-300">{assignMessage}</p>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <button
                                                type="submit"
                                                disabled={assigning}
                                                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-transparent px-6 py-3 text-sm font-semibold text-blue-600 transition-all hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-500/10"
                                            >
                                                {assigning ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Assigning…
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserPlus className="h-4 w-4" />
                                                        Assign Driver
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </motion.section>

                            {/* ═══ CREATE STAFF SECTION ═══ */}
                            <motion.section
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="space-y-6"
                            >
                                <div>
                                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                                        <Users className="h-6 w-6 text-purple-500" />
                                        Create Drivers/Employees
                                    </h2>
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        Provision staff accounts directly from admin panel.
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    {/* Create Driver Form */}
                                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Create Driver</h3>
                                        <form onSubmit={handleCreateDriver} autoComplete="off" className="space-y-4">
                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="driver-name"
                                                    value={driverForm.name}
                                                    onChange={(e) => setDriverForm((p) => ({ ...p, name: e.target.value }))}
                                                    autoComplete="off"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-purple-400"
                                                    placeholder="Enter driver name"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    name="driver-email"
                                                    value={driverForm.email}
                                                    onChange={(e) => setDriverForm((p) => ({ ...p, email: e.target.value }))}
                                                    autoComplete="new-email"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-purple-400"
                                                    placeholder="Enter driver email"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Password
                                                </label>
                                                <input
                                                    type="password"
                                                    name="driver-password"
                                                    minLength={6}
                                                    value={driverForm.password}
                                                    onChange={(e) => setDriverForm((p) => ({ ...p, password: e.target.value }))}
                                                    autoComplete="new-password"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-purple-400"
                                                    placeholder="Enter secure password"
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={creatingDriver}
                                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/30 transition-all hover:from-purple-700 hover:to-purple-800 hover:shadow-xl hover:shadow-purple-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {creatingDriver ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Creating…
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserPlus className="h-4 w-4" />
                                                        Create Driver
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>

                                    {/* Create Employee Form */}
                                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Create Employee</h3>
                                        <form onSubmit={handleCreateEmployee} autoComplete="off" className="space-y-4">
                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="employee-name"
                                                    value={employeeForm.name}
                                                    onChange={(e) => setEmployeeForm((p) => ({ ...p, name: e.target.value }))}
                                                    autoComplete="off"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-teal-400"
                                                    placeholder="Enter employee name"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    name="employee-email"
                                                    value={employeeForm.email}
                                                    onChange={(e) => setEmployeeForm((p) => ({ ...p, email: e.target.value }))}
                                                    autoComplete="new-email"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-teal-400"
                                                    placeholder="Enter employee email"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Password
                                                </label>
                                                <input
                                                    type="password"
                                                    name="employee-password"
                                                    minLength={6}
                                                    value={employeeForm.password}
                                                    onChange={(e) => setEmployeeForm((p) => ({ ...p, password: e.target.value }))}
                                                    autoComplete="new-password"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white dark:focus:border-teal-400"
                                                    placeholder="Enter secure password"
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={creatingEmployee}
                                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/30 transition-all hover:from-teal-700 hover:to-teal-800 hover:shadow-xl hover:shadow-teal-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {creatingEmployee ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Creating…
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserPlus className="h-4 w-4" />
                                                        Create Employee
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>

                                    <AnimatePresence>
                                        {staffError && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/20 dark:bg-red-500/10"
                                            >
                                                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                                <p className="text-sm text-red-700 dark:text-red-300">{staffError}</p>
                                            </motion.div>
                                        )}
                                        {staffMessage && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-500/20 dark:bg-green-500/10"
                                            >
                                                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                                <p className="text-sm text-green-700 dark:text-green-300">{staffMessage}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.section>
                        </div>

                        {/* ═══ FLEET & PERSONNEL MANAGEMENT SECTION ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="space-y-6"
                        >
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Fleet & Personnel Management
                                </h2>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Monitor fleet assignments, driver allocations, and personnel operations with real-time RFID tracking.
                                </p>
                            </div>

                            <div className="grid gap-6 lg:grid-cols-3">
                                {/* Trucks List */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                    <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                                        <Truck className="h-5 w-5 text-blue-500" />
                                        Trucks ({trucks.length})
                                    </h3>
                                    {trucks.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-600 dark:bg-[#081220]">
                                            <Truck className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">No trucks found.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3 max-h-96 overflow-y-auto">
                                            {trucks.map((truck) => (
                                                <motion.div
                                                    key={truck._id}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    whileHover={{ x: 4, scale: 1.01 }}
                                                    className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5 shadow-md transition-all hover:border-blue-300 hover:shadow-xl dark:border-gray-600 dark:from-[#081220] dark:to-[#0a1628] dark:hover:border-blue-500/40 dark:hover:shadow-blue-500/10"
                                                >
                                                    {/* Subtle glow effect */}
                                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-teal-500/5 opacity-0 transition-opacity group-hover:opacity-100" />

                                                    <div className="relative space-y-3">
                                                        {/* Truck Header */}
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30 dark:from-blue-400 dark:to-blue-500">
                                                                    <Truck className="h-6 w-6 text-white" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                                                                        {truck.truckNumber}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                        {truck.capacity}T Capacity
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => promptDeleteTruck(truck)}
                                                                className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-all hover:bg-red-100 hover:shadow-md dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                                Delete
                                                            </button>
                                                        </div>

                                                        {/* Truck Details Grid */}
                                                        <div className="grid grid-cols-2 gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-3 dark:border-gray-700/50 dark:bg-[#060d1a]/50">
                                                            <div className="flex items-center gap-2">
                                                                <Settings className="h-3.5 w-3.5 text-gray-400" />
                                                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                                                    {truck.ownershipType === "company" ? "Company Owned" : "Driver Owned"}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Activity className="h-3.5 w-3.5 text-gray-400" />
                                                                <span className="text-xs capitalize text-gray-600 dark:text-gray-400">
                                                                    {truck.status}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Driver Assignment Section */}
                                                        {truck.driver ? (
                                                            <div className="rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-3 dark:border-green-500/20 dark:from-green-500/10 dark:to-emerald-500/10">
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                                                        {/* Driver Avatar */}
                                                                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-sm font-bold text-white shadow-md">
                                                                            {truck.driver.name?.charAt(0).toUpperCase() || "D"}
                                                                        </div>
                                                                        {/* Driver Info */}
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-xs font-semibold text-green-900 dark:text-green-300 truncate">
                                                                                {truck.driver.name || "Unknown Driver"}
                                                                            </p>
                                                                            <p className="text-xs text-green-700 dark:text-green-400 truncate">
                                                                                {truck.driver.email || "No email"}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    {/* Assignment Badge */}
                                                                    <div className="flex items-center gap-1 rounded-full bg-green-600 px-2 py-1 dark:bg-green-500">
                                                                        <CheckCircle className="h-3 w-3 text-white" />
                                                                        <span className="text-xs font-bold text-white whitespace-nowrap">ASSIGNED</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-600 dark:bg-[#060d1a]/50">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                                                                            <Users className="h-4 w-4 text-gray-400" />
                                                                        </div>
                                                                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                                                            No driver assigned
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-1 rounded-full bg-gray-300 px-2 py-1 dark:bg-gray-600">
                                                                        <AlertCircle className="h-3 w-3 text-gray-600 dark:text-gray-400" />
                                                                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">UNASSIGNED</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* RFID Activity Indicator */}
                                                        <div className="flex items-center justify-between rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 dark:border-purple-500/20 dark:bg-purple-500/10">
                                                            <div className="flex items-center gap-2">
                                                                <Radio className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                                                                <span className="text-xs font-medium text-purple-700 dark:text-purple-300">
                                                                    RFID Monitoring
                                                                </span>
                                                            </div>
                                                            <motion.div
                                                                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                                                transition={{ duration: 2, repeat: Infinity }}
                                                                className="h-2 w-2 rounded-full bg-purple-600 dark:bg-purple-400"
                                                            />
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Drivers List */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                    <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                                        <Users className="h-5 w-5 text-purple-500" />
                                        Drivers ({drivers.length})
                                    </h3>
                                    {drivers.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-600 dark:bg-[#081220]">
                                            <Users className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">No drivers found.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3 max-h-96 overflow-y-auto">
                                            {drivers.map((driver) => (
                                                <motion.div
                                                    key={driver._id}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    whileHover={{ x: 4 }}
                                                    className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 transition-all hover:border-purple-300 hover:bg-purple-50 dark:border-gray-600 dark:bg-[#081220] dark:hover:border-purple-500/30 dark:hover:bg-purple-500/5"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-500/20">
                                                            <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-900 dark:text-white">
                                                                {driver.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {driver.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => promptDeleteUser(driver)}
                                                        className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-all hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        Delete
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Employees List */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                    <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                                        <Shield className="h-5 w-5 text-teal-500" />
                                        Employees ({employees.length})
                                    </h3>
                                    {employees.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-600 dark:bg-[#081220]">
                                            <Shield className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">No employees found.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3 max-h-96 overflow-y-auto">
                                            {employees.map((employee) => (
                                                <motion.div
                                                    key={employee._id}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    whileHover={{ x: 4 }}
                                                    className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 transition-all hover:border-teal-300 hover:bg-teal-50 dark:border-gray-600 dark:bg-[#081220] dark:hover:border-teal-500/30 dark:hover:bg-teal-500/5"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-500/20">
                                                            <Shield className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-900 dark:text-white">
                                                                {employee.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {employee.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => promptDeleteUser(employee)}
                                                        className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-all hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        Delete
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.section>

                        {/* ═══ RECENT BOOKINGS SECTION ═══ */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="space-y-6"
                        >
                            <div>
                                <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
                                    <Package className="h-6 w-6 text-teal-500" />
                                    Recent Bookings
                                </h2>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Latest booking activity across the platform.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                                {recentBookings.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center dark:border-gray-600 dark:bg-[#081220]">
                                        <Package className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
                                        <p className="mt-4 text-lg font-semibold text-gray-500 dark:text-gray-400">
                                            No recent bookings yet.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {recentBookings.map((booking, index) => {
                                            const statusColors = {
                                                pending: { bg: "bg-amber-100 dark:bg-amber-500/20", text: "text-amber-700 dark:text-amber-400", border: "border-amber-200 dark:border-amber-500/30" },
                                                accepted: { bg: "bg-blue-100 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400", border: "border-blue-200 dark:border-blue-500/30" },
                                                "in-progress": { bg: "bg-purple-100 dark:bg-purple-500/20", text: "text-purple-700 dark:text-purple-400", border: "border-purple-200 dark:border-purple-500/30" },
                                                completed: { bg: "bg-green-100 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400", border: "border-green-200 dark:border-green-500/30" },
                                            };
                                            const colors = statusColors[booking.status] || statusColors.pending;

                                            return (
                                                <motion.div
                                                    key={booking._id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.05 * index }}
                                                    className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-4 transition-all hover:border-teal-300 hover:bg-teal-50 dark:border-gray-600 dark:bg-[#081220] dark:hover:border-teal-500/30 dark:hover:bg-teal-500/5"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-500/20">
                                                            <Package className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                                    {booking?.truck?.truckNumber || "Unknown truck"}
                                                                </p>
                                                                <span className={`rounded-full border px-2 py-0.5 text-xs font-bold uppercase ${colors.bg} ${colors.text} ${colors.border}`}>
                                                                    {booking.status}
                                                                </span>
                                                            </div>
                                                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                                Customer: {booking?.customer?.name || "N/A"}
                                                            </p>
                                                            <div className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                                <span>{booking.pickupLocation}</span>
                                                                <ChevronRight className="h-3 w-3" />
                                                                <span>{booking.destination}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            {formatDate(booking.createdAt)}
                                                        </p>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </motion.section>
                    </div>
                )}
            </div>

            {/* ═══ DELETE CONFIRMATION MODAL ═══ */}
            <AnimatePresence>
                {deleteModalContent && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                        onClick={closeDeleteModal}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-[#0d1b2e]"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 dark:bg-red-500/20">
                                        <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                            Confirm Deletion
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            This action cannot be undone
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={closeDeleteModal}
                                    className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-600 dark:bg-[#081220]">
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    You are about to delete {deleteModalContent.type}{" "}
                                    <strong className="font-semibold text-gray-900 dark:text-white">
                                        {deleteModalContent.name}
                                    </strong>
                                    .
                                </p>
                            </div>

                            {deleteError && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-500/20 dark:bg-red-500/10"
                                >
                                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                                    <p className="text-sm text-red-700 dark:text-red-300">{deleteError}</p>
                                </motion.div>
                            )}

                            <div className="mt-6 flex gap-3">
                                <button
                                    type="button"
                                    onClick={closeDeleteModal}
                                    disabled={deleteSubmitting}
                                    className="flex-1 rounded-xl border-2 border-gray-300 bg-transparent px-4 py-3 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={executeDelete}
                                    disabled={deleteSubmitting}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red-500/30 transition-all hover:from-red-700 hover:to-red-800 hover:shadow-xl hover:shadow-red-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deleteSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Deleting…
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="h-4 w-4" />
                                            Yes, Delete
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
