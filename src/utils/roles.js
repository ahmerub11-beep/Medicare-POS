const VALID_ROLES = ["superadmin", "manager", "staff"];

export function normalizeRole(role) {
  if (typeof role !== "string") return null;
  const normalized = role.trim().toLowerCase().replace(/[\s_-]+/g, "");
  return VALID_ROLES.includes(normalized) ? normalized : null;
}

export function normalizeUser(user) {
  if (!user || typeof user !== "object" || Array.isArray(user)) return null;
  return { ...user, role: normalizeRole(user.role) };
}

export function formatRole(role) {
  const normalized = normalizeRole(role);
  if (normalized === "superadmin") return "Super Admin";
  if (normalized === "manager") return "Manager";
  if (normalized === "staff") return "Staff";
  return "Unknown role";
}
