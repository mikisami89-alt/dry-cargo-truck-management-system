import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Mail, Lock, User, CheckCircle, AlertCircle, Loader2, Radio, Shield, TrendingUp } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/utils/constants";

export function CustomerRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ name, email, password });
      setSuccess(true);
      setTimeout(() => {
        navigate(ROUTES.AUTH_CUSTOMER_LOGIN, {
          replace: true,
          state: { registered: true },
        });
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#060d1a] via-[#081220] to-[#0a1628] text-white">
      {/* Animated Background Grid */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(30,64,175,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,64,175,0.5) 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* Floating Glow Orbs */}
      <motion.div
        className="pointer-events-none fixed left-[10%] top-[15%] h-96 w-96 rounded-full bg-blue-500/20 blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none fixed right-[15%] bottom-[20%] h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
      />

      {/* Main Content */}
      <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Premium Glass Card */}
          <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-white/10 to-white/5 p-8 shadow-2xl backdrop-blur-xl">
            {/* Card Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-teal-500/10" />

            {/* Content */}
            <div className="relative">
              {/* Header Section */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8 text-center"
              >
                {/* Icon Badge */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/50"
                >
                  <UserPlus className="h-8 w-8 text-white" />
                </motion.div>

                {/* Eyebrow */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-400"
                >
                  Customer Registration
                </motion.p>

                {/* Title */}
                <motion.h1
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mb-2 text-3xl font-bold text-white"
                >
                  Create Your Account
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-sm text-gray-300"
                >
                  Join our RFID-powered logistics platform
                </motion.p>
              </motion.div>

              {/* Operational Badges */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mb-6 flex flex-wrap items-center justify-center gap-2"
              >
                <div className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5">
                  <Shield className="h-3.5 w-3.5 text-blue-400" />
                  <span className="text-xs font-semibold text-blue-300">Secure Access</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1.5">
                  <Radio className="h-3.5 w-3.5 text-teal-400" />
                  <span className="text-xs font-semibold text-teal-300">RFID Enabled</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-purple-400" />
                  <span className="text-xs font-semibold text-purple-300">Real-Time</span>
                </div>
              </motion.div>

              {/* Form Section */}
              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="rounded-2xl border border-green-500/30 bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring" }}
                      className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-500"
                    >
                      <CheckCircle className="h-6 w-6 text-white" />
                    </motion.div>
                    <p className="text-lg font-semibold text-green-300">Account Created!</p>
                    <p className="mt-1 text-sm text-green-400">Redirecting to sign in...</p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleRegister}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                  >
                    {/* Name Field */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 }}
                    >
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                          <User className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="name"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          disabled={submitting}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-gray-600/50 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 backdrop-blur-sm transition-all focus:border-blue-500/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                    </motion.div>

                    {/* Email Field */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.9 }}
                    >
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                          <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={submitting}
                          placeholder="your.email@example.com"
                          className="w-full rounded-xl border border-gray-600/50 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 backdrop-blur-sm transition-all focus:border-blue-500/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                    </motion.div>

                    {/* Password Field */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.0 }}
                    >
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Password
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                          <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="password"
                          name="password"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                          disabled={submitting}
                          placeholder="Minimum 6 characters"
                          className="w-full rounded-xl border border-gray-600/50 bg-white/5 py-3 pl-12 pr-4 text-white placeholder-gray-500 backdrop-blur-sm transition-all focus:border-blue-500/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-gray-400">
                        Must be at least 6 characters long
                      </p>
                    </motion.div>

                    {/* Error Message */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3"
                        >
                          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
                          <p className="text-sm text-red-300">{error}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit Button */}
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.1 }}
                      whileHover={{ scale: submitting ? 1 : 1.02 }}
                      whileTap={{ scale: submitting ? 1 : 0.98 }}
                      className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                    >
                      {submitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Creating Account...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <UserPlus className="h-5 w-5" />
                          Create Account
                        </span>
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Footer Links */}
              {!success && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="mt-6 space-y-4"
                >
                  {/* Divider */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-600/30" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-gradient-to-br from-white/10 to-white/5 px-3 py-1 text-gray-400">
                        Already have an account?
                      </span>
                    </div>
                  </div>

                  {/* Sign In Link */}
                  <Link
                    to={ROUTES.AUTH_CUSTOMER_LOGIN}
                    className="block rounded-xl border border-gray-600/30 bg-white/5 py-3 text-center font-semibold text-gray-300 backdrop-blur-sm transition-all hover:border-blue-500/30 hover:bg-white/10 hover:text-white"
                  >
                    Sign In Instead
                  </Link>

                  {/* Portal Switch */}
                  <div className="flex items-center justify-center gap-3 text-sm text-gray-400">
                    <Link
                      to={ROUTES.AUTH_DRIVER}
                      className="transition-colors hover:text-blue-400"
                    >
                      Driver Portal
                    </Link>
                    <span>·</span>
                    <Link
                      to={ROUTES.AUTH_EMPLOYEE}
                      className="transition-colors hover:text-teal-400"
                    >
                      Staff Portal
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Bottom Notice */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="mt-6 text-center text-xs text-gray-500"
          >
            Driver and employee accounts are provisioned by admin.
            <br />
            Self-service registration is for customers only.
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
