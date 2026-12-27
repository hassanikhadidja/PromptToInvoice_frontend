export function isAdminUser(user) {
  return user?.role === "admin";
}

export function homePathForUser(user) {
  return isAdminUser(user) ? "/app/admin/users" : "/app/dashboard";
}

export function isAdminPath(pathname) {
  return typeof pathname === "string" && pathname.startsWith("/app/admin");
}
