import { motion } from "framer-motion";
import {
    Star,
    Package,
    Truck,
    User,
    MapPin,
    CheckCircle,
    Shield,
    TrendingUp,
    Activity,
    AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { getEmployeeReviews } from "@/services/employee.service";

export function CargoVerificationReviews() {
    const [reviews, setReviews] = useState([]);
    const [analytics, setAnalytics] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterRating, setFilterRating] = useState("all");

    useEffect(() => {
        async function fetchReviews() {
            setLoading(true);
            setError("");
            try {
                const data = await getEmployeeReviews();
                setReviews(data.reviews || []);
                setAnalytics(data.analytics || {});
            } catch (err) {
                console.error("Failed to fetch reviews:", err);
                const errorMessage = err.message || "Failed to load reviews";
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        }
        fetchReviews();
        // Auto-refresh every 60 seconds
        const interval = setInterval(fetchReviews, 60000);
        return () => clearInterval(interval);
    }, []);

    // Filter reviews
    const filteredReviews = reviews.filter((review) => {
        const matchesSearch =
            searchTerm === "" ||
            review.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.truck.truckNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.driver.name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRating =
            filterRating === "all" ||
            (filterRating === "5" && review.rating === 5) ||
            (filterRating === "4" && review.rating === 4) ||
            (filterRating === "3" && review.rating === 3) ||
            (filterRating === "low" && review.rating < 3);

        return matchesSearch && matchesRating;
    });

    function getVerificationStatus(verification) {
        if (verification.loadingConfirmed && verification.unloadingConfirmed) {
            return { label: "VERIFIED", color: "green" };
        }
        if (verification.status === "completed") {
            return { label: "COMPLETED", color: "blue" };
        }
        if (verification.loadingConfirmed) {
            return { label: "IN TRANSIT", color: "amber" };
        }
        return { label: "PENDING", color: "gray" };
    }

    function formatDate(dateString) {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    }

    return (
        <div className="space-y-6">
            {/* Analytics Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6 shadow-lg dark:border-blue-500/20 dark:from-blue-500/10 dark:to-[#0d1b2e]/80"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                Avg Rating
                            </p>
                            <p className="mt-1 text-3xl font-bold text-blue-600 dark:text-blue-400">
                                {analytics.averageRating || "0.0"}
                            </p>
                        </div>
                        <Star className="h-10 w-10 text-blue-500 dark:text-blue-400" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-white p-6 shadow-lg dark:border-green-500/20 dark:from-green-500/10 dark:to-[#0d1b2e]/80"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                Total Reviews
                            </p>
                            <p className="mt-1 text-3xl font-bold text-green-600 dark:text-green-400">
                                {analytics.totalReviews || 0}
                            </p>
                        </div>
                        <Activity className="h-10 w-10 text-green-500 dark:text-green-400" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6 shadow-lg dark:border-purple-500/20 dark:from-purple-500/10 dark:to-[#0d1b2e]/80"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                Verified
                            </p>
                            <p className="mt-1 text-3xl font-bold text-purple-600 dark:text-purple-400">
                                {analytics.verifiedDeliveries || 0}
                            </p>
                        </div>
                        <Shield className="h-10 w-10 text-purple-500 dark:text-purple-400" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6 shadow-lg dark:border-teal-500/20 dark:from-teal-500/10 dark:to-[#0d1b2e]/80"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                Completed
                            </p>
                            <p className="mt-1 text-3xl font-bold text-teal-600 dark:text-teal-400">
                                {analytics.completedDeliveries || 0}
                            </p>
                        </div>
                        <CheckCircle className="h-10 w-10 text-teal-500 dark:text-teal-400" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 shadow-lg dark:border-amber-500/20 dark:from-amber-500/10 dark:to-[#0d1b2e]/80"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                                Satisfaction
                            </p>
                            <p className="mt-1 text-3xl font-bold text-amber-600 dark:text-amber-400">
                                {analytics.satisfactionRate || 0}%
                            </p>
                        </div>
                        <TrendingUp className="h-10 w-10 text-amber-500 dark:text-amber-400" />
                    </div>
                </motion.div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Cargo Verification Reviews
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Monitor customer feedback and delivery verification
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        type="text"
                        placeholder="Search customer, truck, driver..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white"
                    />
                    <select
                        value={filterRating}
                        onChange={(e) => setFilterRating(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-[#081220] dark:text-white"
                    >
                        <option value="all">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="low">Below 3 Stars</option>
                    </select>
                </div>
            </div>

            {/* Reviews List */}
            {loading ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-[#0d1b2e]/80">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                        Loading reviews...
                    </p>
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-500/20 dark:bg-red-500/10">
                    <div className="flex items-center gap-3">
                        <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                        <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                            {error}
                        </p>
                    </div>
                </div>
            ) : filteredReviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center dark:border-gray-600 dark:bg-[#081220]">
                    <Package className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
                    <p className="mt-4 text-sm font-semibold text-gray-500 dark:text-gray-400">
                        No reviews found
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    {filteredReviews.map((review, index) => {
                        const status = getVerificationStatus(review.verification);
                        return (
                            <motion.div
                                key={review.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                whileHover={{ y: -4, scale: 1.01 }}
                                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-lg transition-all hover:shadow-xl dark:border-gray-700 dark:bg-[#0d1b2e]/80"
                            >
                                {/* Glow effect */}
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-teal-500/5 opacity-0 transition-opacity group-hover:opacity-100" />

                                <div className="relative space-y-4">
                                    {/* Header */}
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-500 text-lg font-bold text-white">
                                                {review.customer.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                    {review.customer.name}
                                                </p>
                                                <div className="flex items-center gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-4 w-4 ${i < review.rating
                                                                ? "fill-yellow-400 text-yellow-400"
                                                                : "text-gray-300 dark:text-gray-600"
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${status.color === "green"
                                                ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300"
                                                : status.color === "blue"
                                                    ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                                    : status.color === "amber"
                                                        ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                                                        : "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-300"
                                                }`}
                                        >
                                            {status.label}
                                        </span>
                                    </div>

                                    {/* Comment */}
                                    {review.comment && (
                                        <p className="text-sm italic text-gray-600 dark:text-gray-300">
                                            "{review.comment}"
                                        </p>
                                    )}

                                    {/* Details Grid */}
                                    <div className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-[#081220]">
                                        <div className="flex items-center gap-2">
                                            <Truck className="h-4 w-4 text-blue-500" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Truck:
                                            </span>
                                            <span className="text-xs font-semibold text-gray-900 dark:text-white">
                                                {review.truck.truckNumber}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-purple-500" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Driver:
                                            </span>
                                            <span className="text-xs font-semibold text-gray-900 dark:text-white">
                                                {review.driver.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Package className="h-4 w-4 text-teal-500" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Cargo:
                                            </span>
                                            <span className="text-xs font-semibold text-gray-900 dark:text-white">
                                                {review.cargo.details}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4 text-red-500" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Route:
                                            </span>
                                            <span className="text-xs font-semibold text-gray-900 dark:text-white">
                                                {review.cargo.pickupLocation} → {review.cargo.destination}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Footer */}
                                    <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700">
                                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                            {review.verification.loadingConfirmed && (
                                                <div className="flex items-center gap-1">
                                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                                    <span>Loaded</span>
                                                </div>
                                            )}
                                            {review.verification.unloadingConfirmed && (
                                                <div className="flex items-center gap-1">
                                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                                    <span>Unloaded</span>
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-400 dark:text-gray-500">
                                            {formatDate(review.ratedAt)}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
