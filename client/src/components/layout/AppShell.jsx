import { Outlet, useLocation } from "react-router-dom";

import { ROUTES } from "@/utils/constants";
import { AppHeader } from "./AppHeader";
import { EmployeeNavbar } from "./EmployeeNavbar";

/** Auth paths that get the clean light-gray background and no dark header */
const AUTH_PATHS = [
  ROUTES.AUTH_LOGIN,
  ROUTES.AUTH_REGISTER,
  ROUTES.AUTH_CUSTOMER_LOGIN,
  ROUTES.AUTH_CUSTOMER_REGISTER,
  ROUTES.AUTH_DRIVER,
  ROUTES.AUTH_EMPLOYEE,
];

export function AppShell() {
  const location = useLocation();
  const isHome = location.pathname === ROUTES.HOME;
  const isAuth = AUTH_PATHS.some((p) => location.pathname.startsWith(p));

  if (isAuth) {
    return (
      <div className="sauth-shell">
        <Outlet />
      </div>
    );
  }

  const isCustomerDashboard = location.pathname.startsWith(ROUTES.CUSTOMER);
  const isDriverDashboard = location.pathname.startsWith(ROUTES.DRIVER);
  const isEmployeeDashboard = location.pathname.startsWith(ROUTES.EMPLOYEE);
  const isAdminDashboard = location.pathname.startsWith(ROUTES.ADMIN);

  return (
    <div className="app-shell bg-gray-50 dark:bg-[#081220] min-h-screen text-gray-900 dark:text-gray-100 font-sans transition-colors duration-300">
      {!isHome && !isCustomerDashboard && !isDriverDashboard && !isEmployeeDashboard && !isAdminDashboard ? <AppHeader /> : null}
      {isEmployeeDashboard ? <EmployeeNavbar /> : null}
      <main className={isHome || isCustomerDashboard || isDriverDashboard || isEmployeeDashboard || isAdminDashboard ? "app-main app-main--landing" : "app-main"}>
        <Outlet />
      </main>
    </div>
  );
}
