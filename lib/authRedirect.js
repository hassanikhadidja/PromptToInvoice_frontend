export function safeInternalPath(value, fallback = "/app/dashboard") {
  if (!value || typeof value !== "string") return fallback;

  const path = value.trim();
  if (!path.startsWith("/")) return fallback;
  if (path.startsWith("//")) return fallback;
  if (path.includes("://") || path.includes("\\")) return fallback;

  return path;
}
