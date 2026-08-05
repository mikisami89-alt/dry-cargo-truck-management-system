import { ROLES, ROUTES } from "./constants";

/**
 * Where to send users when they need to sign in for a protected area.
 * Now always returns the unified login page — role is detected by the backend.
 */
export function getLoginPathForAllowedRoles(_allowedRoles) {
  return ROUTES.AUTH_LOGIN;
}

export function portalRoleMismatchMessage(role, portal) {
  const who = role === ROLES.ADMIN ? "an administrator account" : `a ${role} account`;
  switch (portal) {
    case "customer":
      return `This is ${who}. Use the driver or staff sign-in page instead.`;
    case "driver":
      return `This is ${who}. Use the customer or staff sign-in page instead.`;
    case "employee":
      return `This is ${who}. Use the customer or driver sign-in page instead.`;
    default:
      return "This account cannot sign in here.";
  }
}
