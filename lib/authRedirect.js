export function safeInternalPath(value, fallback = "/app/dashboard") {
  if (!value || typeof value !== "string") return fallback;

  const path = value.trim();
  if (!path.startsWith("/")) return fallback;
  if (path.startsWith("//")) return fallback;
  if (path.includes("://") || path.includes("\\")) return fallback;

  return path;
}

export function isAdminUser(user) {
  return user?.role === "admin";
}

export function homePathForUser(user) {
  return isAdminUser(user) ? "/admin" : "/app/dashboard";
}

export function postLoginPath(user, from) {
  const home = homePathForUser(user);
  const path = safeInternalPath(from, home);

  if (isAdminUser(user)) {
    return path.startsWith("/admin") ? path : home;
  }

  if (path.startsWith("/admin")) return home;
  return path;
}
