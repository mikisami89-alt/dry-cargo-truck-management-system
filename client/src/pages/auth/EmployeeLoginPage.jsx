import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { AuthCard } from "@/components/auth/AuthCard";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/utils/constants";

/**
 * Employees and administrators share this portal.
 * No role enforcement — backend reads role from DB and returns redirectTo.
 */
export function EmployeeLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // No allowedRoles — backend determines role, frontend redirects automatically
      const data = await login({ email, password });
      setSuccess(true);
      const dest = from || data.redirectTo || "/employee";
      setTimeout(() => navigate(dest, { replace: true }), 350);
    } catch (err) {
      setError(err.message || "Sign in failed");
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Sign in"
      title="Staff sign in"
      subtitle="Yard, bookings, RFID, and administration. Administrators use this same page."
      footer={
        <p className="auth-card__links">
          <Link to={ROUTES.AUTH_LOGIN}>All sign-in options</Link>
        </p>
      }
    >
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            key="success"
            className="form-success"
            role="status"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            ✓ Signed in — redirecting…
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            className="auth-form"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <label className="auth-label">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitting}
              />
            </label>
            <label className="auth-label">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={submitting}
              />
            </label>

            <AnimatePresence>
              {error ? (
                <motion.p
                  className="form-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <button
              type="submit"
              className="button-primary button-block"
              disabled={submitting}
            >
              {submitting ? (
                <span className="login-btn-inner">
                  <span className="login-spinner" aria-hidden />
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}
