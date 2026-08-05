import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/constants";
import { getDashboardPathForRole } from "@/utils/roleRoutes";
import { useAuth } from "@/hooks/useAuth";

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <section className="page centered">
      <h1>Access denied</h1>
      <p>You do not have permission to view this page.</p>
      {user ? (
        <p>
          <Link to={getDashboardPathForRole(user.role)}>Back to your dashboard</Link>
        </p>
      ) : (
        <p>
          <Link to={ROUTES.AUTH_LOGIN}>Sign in</Link>
        </p>
      )}
    </section>
  );
}
