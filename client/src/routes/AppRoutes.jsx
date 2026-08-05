import { Navigate, Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GuestRoute } from "@/components/auth/GuestRoute";
import { AppShell } from "@/components/layout/AppShell";
import { ROLES, ROUTES } from "@/utils/constants";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { CustomerLoginPage } from "@/pages/auth/CustomerLoginPage";
import { CustomerRegisterPage } from "@/pages/auth/CustomerRegisterPage";
import { DriverLoginPage } from "@/pages/auth/DriverLoginPage";
import { EmployeeLoginPage } from "@/pages/auth/EmployeeLoginPage";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { CustomerBookingsPage } from "@/pages/customer/CustomerBookingsPage";
import { CustomerDashboard } from "@/pages/customer/CustomerDashboard";
import { DriverDashboard } from "@/pages/driver/DriverDashboard";
import { EmployeeDashboard } from "@/pages/employee/EmployeeDashboard";
import { HomePage } from "@/pages/common/HomePage";
import { NotFoundPage } from "@/pages/common/NotFoundPage";
import { UnauthorizedPage } from "@/pages/common/UnauthorizedPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />

        {/* Guest-only routes — authenticated users are redirected to their dashboard */}
        <Route element={<GuestRoute />}>
          {/* ── Primary unified auth pages (new design) ── */}
          <Route path={ROUTES.AUTH_LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.AUTH_REGISTER} element={<RegisterPage />} />

          {/* ── Legacy role-specific portals (kept for bookmarks / direct links) ── */}
          <Route path={ROUTES.AUTH_CUSTOMER_LOGIN} element={<CustomerLoginPage />} />
          <Route path={ROUTES.AUTH_CUSTOMER_REGISTER} element={<CustomerRegisterPage />} />
          <Route path={ROUTES.AUTH_DRIVER} element={<DriverLoginPage />} />
          <Route path={ROUTES.AUTH_EMPLOYEE} element={<EmployeeLoginPage />} />
        </Route>

        {/* Legacy redirects */}
        <Route path="/auth/customer" element={<Navigate to={ROUTES.AUTH_LOGIN} replace />} />
        <Route path="/auth/register" element={<Navigate to={ROUTES.AUTH_REGISTER} replace />} />

        {/* ── Protected dashboards ── */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]} />}>
          <Route path={ROUTES.CUSTOMER} element={<CustomerDashboard />} />
          <Route path={ROUTES.CUSTOMER_BOOKINGS} element={<CustomerBookingsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.DRIVER]} />}>
          <Route path={ROUTES.DRIVER} element={<DriverDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]} />}>
          <Route path={ROUTES.EMPLOYEE} element={<EmployeeDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route path={ROUTES.ADMIN} element={<AdminDashboard />} />
        </Route>

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  );
}
