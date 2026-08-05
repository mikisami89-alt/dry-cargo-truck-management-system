/** Align with backend `config/roles.js` */
export const ROLES = Object.freeze({
  ADMIN: "admin",
  EMPLOYEE: "employee",
  DRIVER: "driver",
  CUSTOMER: "customer",
});

export const ROUTES = Object.freeze({
  HOME: "/",
  /** Unified login — no role selection, backend auto-detects */
  AUTH_LOGIN: "/auth/login",
  /** Unified register page */
  AUTH_REGISTER: "/auth/register",
  /** Customer sign-in page (kept for backward compat + direct links) */
  AUTH_CUSTOMER_LOGIN: "/auth/customer/login",
  /** Customer register page */
  AUTH_CUSTOMER_REGISTER: "/auth/customer/register",
  /** Backward-compatible customer auth root */
  AUTH_CUSTOMER: "/auth/customer/login",
  /** Driver sign-in (accounts created by admin) */
  AUTH_DRIVER: "/auth/driver",
  /** Employee & admin sign-in (no separate admin login) */
  AUTH_EMPLOYEE: "/auth/employee",
  UNAUTHORIZED: "/unauthorized",
  CUSTOMER: "/customer",
  CUSTOMER_BOOKINGS: "/customer/bookings",
  DRIVER: "/driver",
  EMPLOYEE: "/employee",
  ADMIN: "/admin",
});
