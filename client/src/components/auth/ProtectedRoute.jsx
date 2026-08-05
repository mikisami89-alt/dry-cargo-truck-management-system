import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";
import { authDebug } from "@/utils/authDebug";
import { ROUTES } from "@/utils/constants";

/**
 * Requires authentication. Optionally restricts by `allowedRoles`.
 * Unauthenticated users are sent to the unified /auth/login page.
 * Session hydration is handled globally by AuthGate before routes render.
 */
export function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    authDebug("guard:redirect-login", {
      path: location.pathname,
      allowedRoles,
    });
    // Always redirect to the unified login — no role-specific login routing
    return (
      <Navigate
        to={ROUTES.AUTH_LOGIN}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    authDebug("guard:redirect-unauthorized", {
      path: location.pathname,
      role: user.role,
    });
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  authDebug("guard:allow", { path: location.pathname, role: user.role });
  return <Outlet />;
}
