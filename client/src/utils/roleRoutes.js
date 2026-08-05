import { ROLES, ROUTES } from "./constants";

/**
 * Default dashboard path for a role (post-login redirect).
 */
export function getDashboardPathForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return ROUTES.ADMIN;
    case ROLES.EMPLOYEE:
      return ROUTES.EMPLOYEE;
    case ROLES.DRIVER:
      return ROUTES.DRIVER;
    case ROLES.CUSTOMER:
      return ROUTES.CUSTOMER;
    default:
      return ROUTES.HOME;
  }
}
