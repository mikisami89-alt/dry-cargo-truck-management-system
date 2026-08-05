import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "@/hooks/useAuth";
import { ROLES, ROUTES } from "@/utils/constants";
import { getDashboardPathForRole } from "@/utils/roleRoutes";

/**
 * Role-aware application header.
 *
 * Guest      → Login · Register
 * Customer   → Dashboard · My Bookings · Logout
 * Driver     → Driver Dashboard · Assigned Cargo · Logout
 * Employee   → Dashboard · RFID Scanner · Cargo Logs · Logout
 * Admin      → Admin Panel · Manage Users · Logout
 */
export function AppHeader() {
  const { user, logout, isAuthenticated, authReady, role } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate(ROUTES.HOME, { replace: true });
  }

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to={ROUTES.HOME} className="app-header__brand">
          Dry Cargo TMS
        </Link>

        <nav className="app-header__nav" aria-label="Main">
          <AnimatePresence mode="wait" initial={false}>
            {!authReady ? null : !isAuthenticated ? (
              /* ── Guest ── */
              <motion.div
                key="guest"
                className="app-header__portals"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Link to={ROUTES.AUTH_LOGIN}>Sign in</Link>
                <Link to={ROUTES.AUTH_CUSTOMER_REGISTER} className="app-header__staff">
                  Register
                </Link>
              </motion.div>
            ) : (
              /* ── Authenticated ── */
              <motion.div
                key={role}
                className="app-header__auth-nav"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                {/* Role-specific nav links */}
                {role === ROLES.CUSTOMER && (
                  <>
                    <Link to={ROUTES.CUSTOMER} className="app-header__dash">
                      Dashboard
                    </Link>
                    <Link to={ROUTES.CUSTOMER_BOOKINGS} className="app-header__dash">
                      My Bookings
                    </Link>
                  </>
                )}

                {role === ROLES.DRIVER && (
                  <>
                    <Link to={ROUTES.DRIVER} className="app-header__dash">
                      Driver Dashboard
                    </Link>
                    <Link to={`${ROUTES.DRIVER}?tab=cargo`} className="app-header__dash">
                      Assigned Cargo
                    </Link>
                  </>
                )}

                {role === ROLES.EMPLOYEE && (
                  <>
                    <Link to={ROUTES.EMPLOYEE} className="app-header__dash">
                      Dashboard
                    </Link>
                    <Link to={`${ROUTES.EMPLOYEE}?tab=rfid`} className="app-header__dash">
                      RFID Scanner
                    </Link>
                    <Link to={`${ROUTES.EMPLOYEE}?tab=logs`} className="app-header__dash">
                      Cargo Logs
                    </Link>
                  </>
                )}

                {role === ROLES.ADMIN && (
                  <>
                    <Link to={ROUTES.ADMIN} className="app-header__dash">
                      Admin Panel
                    </Link>
                    <Link to={`${ROUTES.ADMIN}?tab=users`} className="app-header__dash">
                      Manage Users
                    </Link>
                  </>
                )}

                {/* User identity chip */}
                <span className="app-header__user">
                  {user?.name}
                  <span className="app-header__role-chip" data-role={role}>
                    {role}
                  </span>
                </span>

                <button
                  type="button"
                  className="button-ghost app-header__logout"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </div>
    </header>
  );
}
