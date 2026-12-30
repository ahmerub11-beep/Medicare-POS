import { normalizeRole } from "./roles";

export function hasRole(user, allowedRoles) {
  const role = normalizeRole(user?.role);
  if (!role) return false;

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.some((allowedRole) => normalizeRole(allowedRole) === role);
}
