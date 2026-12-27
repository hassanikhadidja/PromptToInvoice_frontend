import { API_BASE } from "@/lib/apiBase";
import { friendlyNetworkError, readApiError } from "@/lib/apiError";

export async function adminFetch(path, token) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const { message } = await readApiError(
        res,
        "Could not load admin data. Please try again."
      );
      throw new Error(message);
    }
    const data = await res.json().catch(() => ({}));
    if (!data.success) {
      throw new Error(data.message || "Could not load admin data. Please try again.");
    }
    return data.data;
  } catch (err) {
    throw new Error(
      friendlyNetworkError(
        err,
        "Cannot reach the server. Check that the backend is running, then try again."
      )
    );
  }
}

export function formatMoney(amount, currency = "USD") {
  const value = Number(amount || 0);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency || "USD"} ${value.toFixed(2)}`;
  }
}

export function formatMoneyList(buckets = [], field = "paidAmount") {
  if (!Array.isArray(buckets) || buckets.length === 0) {
    return formatMoney(0, "USD");
  }
  return buckets
    .map((bucket) => formatMoney(bucket[field], bucket.currency))
    .join(" · ");
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
