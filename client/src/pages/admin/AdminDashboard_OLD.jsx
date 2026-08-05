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
    setDeleteModalContent({ id: u._id, type: "driver", name: u.name });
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
      if (deleteModalContent.type === "driver") {
        await deleteUser(deleteModalContent.id);
        setDeleteMessage("Driver deleted successfully.");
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

  const statCards = useMemo(
    () => [
      { title: "Total trucks", value: stats.totalTrucks ?? 0 },
      { title: "Available trucks", value: stats.availableTrucks ?? 0 },
      { title: "Total bookings", value: stats.totalBookings ?? 0 },
      { title: "Pending bookings", value: stats.pendingBookings ?? 0 },
      { title: "Completed bookings", value: stats.completedBookings ?? 0 },
      { title: "Total drivers", value: stats.totalDrivers ?? 0 },
      { title: "Total customers", value: stats.totalCustomers ?? 0 },
      { title: "RFID activity", value: stats.totalRFIDLogs ?? 0 },
    ],
    [stats]
  );

  const drivers = useMemo(() => users.filter((u) => u.role === "driver"), [users]);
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
                  "blue", "green", "purple", "amber", "emerald", "cyan", "indigo", "teal"
                ];
                const Icon = icons[index] || Activity;
                const color = colors[index] || "blue";

                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index, type: "spring" }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className={`group relative overflow-hidden rounded-2xl border bg-white p-6 shadow-lg transition-all dark:bg-[#0d1b2e]/80 border-${color}-200 dark:border-${color}-500/20 shadow-${color}-900/5`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br from-${color}-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100`} />
                    <div className="relative">
                      <div className="flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${color}-100 dark:bg-${color}-500/20`}>
                          <Icon className={`h-6 w-6 text-${color}-600 dark:text-${color}-400`} />
                        </div>
                        <TrendingUp className={`h-5 w-5 text-${color}-500 opacity-50`} />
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

            <div className="admin-layout">
              <section className="admin-section">
                <h2>Manage trucks</h2>
                <p className="muted">Create fleet entries and assign drivers to company-owned trucks.</p>

                <form onSubmit={handleCreateTruck} className="auth-form">
                  <label className="auth-label">
                    <span>Truck number</span>
                    <input
                      value={truckForm.truckNumber}
                      onChange={(e) => setTruckForm((p) => ({ ...p, truckNumber: e.target.value }))}
                      required
                    />
                  </label>
                  <label className="auth-label">
                    <span>Capacity (tons)</span>
                    <input
                      type="number"
                      min="1"
                      value={truckForm.capacity}
                      onChange={(e) => setTruckForm((p) => ({ ...p, capacity: e.target.value }))}
                      required
                    />
                  </label>
                  <label className="auth-label">
                    <span>Ownership type</span>
                    <select
                      className="market-select"
                      value={truckForm.ownershipType}
                      onChange={(e) =>
                        setTruckForm((p) => ({
                          ...p,
                          ownershipType: e.target.value,
                          driver: e.target.value === "company" ? "" : p.driver,
                        }))
                      }
                    >
                      <option value="company">Company</option>
                      <option value="driver">Driver-owned</option>
                    </select>
                  </label>

                  {truckForm.ownershipType === "driver" ? (
                    <label className="auth-label">
                      <span>Driver</span>
                      <select
                        className="market-select"
                        value={truckForm.driver}
                        onChange={(e) => setTruckForm((p) => ({ ...p, driver: e.target.value }))}
                        required
                      >
                        <option value="">Select driver</option>
                        {drivers.map((driver) => (
                          <option key={driver._id} value={driver._id}>
                            {driver.name} ({driver.email})
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}

                  {truckError ? <p className="form-error">{truckError}</p> : null}
                  {truckMessage ? <p className="form-success">{truckMessage}</p> : null}

                  <button type="submit" className="button-primary" disabled={creatingTruck}>
                    {creatingTruck ? "Creating truck…" : "Create truck"}
                  </button>
                </form>

                <hr className="admin-divider" />

                <h3>Assign driver to company truck</h3>
                <form onSubmit={handleAssignDriver} className="auth-form">
                  <label className="auth-label">
                    <span>Truck</span>
                    <select
                      className="market-select"
                      value={assignForm.truckId}
                      onChange={(e) => setAssignForm((p) => ({ ...p, truckId: e.target.value }))}
                      required
                    >
                      <option value="">Select truck</option>
                      {companyTrucks.map((truck) => (
                        <option key={truck._id} value={truck._id}>
                          {truck.truckNumber} ({truck.capacity} tons)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="auth-label">
                    <span>Driver</span>
                    <select
                      className="market-select"
                      value={assignForm.driverId}
                      onChange={(e) => setAssignForm((p) => ({ ...p, driverId: e.target.value }))}
                      required
                    >
                      <option value="">Select driver</option>
                      {drivers.map((driver) => (
                        <option key={driver._id} value={driver._id}>
                          {driver.name} ({driver.email})
                        </option>
                      ))}
                    </select>
                  </label>

                  {assignError ? <p className="form-error">{assignError}</p> : null}
                  {assignMessage ? <p className="form-success">{assignMessage}</p> : null}

                  <button type="submit" className="button-secondary" disabled={assigning}>
                    {assigning ? "Assigning…" : "Assign driver"}
                  </button>
                </form>
              </section>

              <section className="admin-section">
                <h2>Create drivers/employees</h2>
                <p className="muted">Provision staff accounts directly from admin panel.</p>

                <div className="admin-form-grid">
                  <form onSubmit={handleCreateDriver} className="auth-form">
                    <h3>Create driver</h3>
                    <label className="auth-label">
                      <span>Name</span>
                      <input
                        value={driverForm.name}
                        onChange={(e) => setDriverForm((p) => ({ ...p, name: e.target.value }))}
                        required
                      />
                    </label>
                    <label className="auth-label">
                      <span>Email</span>
                      <input
                        type="email"
                        value={driverForm.email}
                        onChange={(e) => setDriverForm((p) => ({ ...p, email: e.target.value }))}
                        required
                      />
                    </label>
                    <label className="auth-label">
                      <span>Password</span>
                      <input
                        type="password"
                        minLength={6}
                        value={driverForm.password}
                        onChange={(e) => setDriverForm((p) => ({ ...p, password: e.target.value }))}
                        required
                      />
                    </label>
                    <button type="submit" className="button-primary" disabled={creatingDriver}>
                      {creatingDriver ? "Creating…" : "Create driver"}
                    </button>
                  </form>

                  <form onSubmit={handleCreateEmployee} className="auth-form">
                    <h3>Create employee</h3>
                    <label className="auth-label">
                      <span>Name</span>
                      <input
                        value={employeeForm.name}
                        onChange={(e) => setEmployeeForm((p) => ({ ...p, name: e.target.value }))}
                        required
                      />
                    </label>
                    <label className="auth-label">
                      <span>Email</span>
                      <input
                        type="email"
                        value={employeeForm.email}
                        onChange={(e) => setEmployeeForm((p) => ({ ...p, email: e.target.value }))}
                        required
                      />
                    </label>
                    <label className="auth-label">
                      <span>Password</span>
                      <input
                        type="password"
                        minLength={6}
                        value={employeeForm.password}
                        onChange={(e) =>
                          setEmployeeForm((p) => ({ ...p, password: e.target.value }))
                        }
                        required
                      />
                    </label>
                    <button type="submit" className="button-secondary" disabled={creatingEmployee}>
                      {creatingEmployee ? "Creating…" : "Create employee"}
                    </button>
                  </form>
                </div>

                {staffError ? <p className="form-error">{staffError}</p> : null}
                {staffMessage ? <p className="form-success">{staffMessage}</p> : null}
              </section>
            </div>

            <section className="admin-section admin-section--recent">
              <h2>Current Fleet & Drivers</h2>
              <p className="muted">Manage and safely remove trucks or drivers from the system.</p>
              <div className="admin-layout" style={{ marginTop: "1rem", marginBottom: 0 }}>
                <div className="admin-section" style={{ background: "rgba(15, 20, 25, 0.4)", border: "1px dashed var(--border)" }}>
                  <h3>Trucks</h3>
                  {trucks.length === 0 ? <p className="muted">No trucks found.</p> : (
                    <div className="recent-booking-list">
                      {trucks.map(t => (
                        <article key={t._id} className="recent-booking-item" style={{ alignItems: "center", padding: "0.55rem 0.75rem" }}>
                          <div>
                            <p className="recent-booking-item__title">{t.truckNumber} · {t.capacity}T</p>
                            <p className="recent-booking-item__meta">Status: {t.status} | Type: {t.ownershipType}</p>
                          </div>
                          <button type="button" className="button-secondary" style={{ borderColor: "var(--danger)", color: "var(--danger)", padding: "0.35rem 0.65rem", fontSize: "0.85rem" }} onClick={() => promptDeleteTruck(t)}>
                            Delete
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
                <div className="admin-section" style={{ background: "rgba(15, 20, 25, 0.4)", border: "1px dashed var(--border)" }}>
                  <h3>Drivers</h3>
                  {drivers.length === 0 ? <p className="muted">No drivers found.</p> : (
                    <div className="recent-booking-list">
                      {drivers.map(d => (
                        <article key={d._id} className="recent-booking-item" style={{ alignItems: "center", padding: "0.55rem 0.75rem" }}>
                          <div>
                            <p className="recent-booking-item__title">{d.name}</p>
                            <p className="recent-booking-item__meta">{d.email}</p>
                          </div>
                          <button type="button" className="button-secondary" style={{ borderColor: "var(--danger)", color: "var(--danger)", padding: "0.35rem 0.65rem", fontSize: "0.85rem" }} onClick={() => promptDeleteUser(d)}>
                            Delete
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {deleteMessage ? <p className="form-success" style={{ marginTop: "1rem", marginBottom: 0 }}>{deleteMessage}</p> : null}
            </section>

            <section className="admin-section admin-section--recent">
              <h2>Recent bookings</h2>
              {recentBookings.length === 0 ? (
                <p className="muted">No recent bookings yet.</p>
              ) : (
                <div className="recent-booking-list">
                  {recentBookings.map((booking) => (
                    <article key={booking._id} className="recent-booking-item">
                      <div>
                        <p className="recent-booking-item__title">
                          {booking?.truck?.truckNumber || "Unknown truck"} · {booking.status}
                        </p>
                        <p className="recent-booking-item__meta">
                          Customer: {booking?.customer?.name || "N/A"}
                        </p>
                        <p className="recent-booking-item__meta">
                          {booking.pickupLocation} → {booking.destination}
                        </p>
                      </div>
                      <p className="recent-booking-item__time">{formatDate(booking.createdAt)}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}

        {deleteModalContent ? (
          <div className="market-modal-backdrop" role="presentation" onClick={closeDeleteModal}>
            <div className="market-modal" role="dialog" onClick={e => e.stopPropagation()}>
              <h3>Are you sure?</h3>
              <p className="muted" style={{ marginBottom: "1.5rem" }}>
                You are about to delete {deleteModalContent.type} <strong>{deleteModalContent.name}</strong>.
                This action cannot be undone.
              </p>

              {deleteError ? <p className="form-error" style={{ marginBottom: "1rem" }}>{deleteError}</p> : null}

              <div className="market-modal__actions">
                <button type="button" className="button-secondary" onClick={closeDeleteModal} disabled={deleteSubmitting}>
                  Cancel
                </button>
                <button type="button" className="button-primary" style={{ background: "var(--danger)", color: "#fff" }} onClick={executeDelete} disabled={deleteSubmitting}>
                  {deleteSubmitting ? "Deleting…" : "Yes, delete"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
      );
}
