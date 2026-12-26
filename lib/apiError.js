function looksTechnical(message) {
  const text = String(message || "").trim();
  if (!text) return true;
  if (text.startsWith("{") || text.startsWith("<") || text.startsWith("[")) return true;
  if (/failed to fetch|networkerror|load failed/i.test(text)) return true;
  if (/ECONNREFUSED|ENOTFOUND|ECONNRESET/i.test(text)) return true;
  if (/^server error\.?$/i.test(text) || /^internal server error\.?$/i.test(text)) return true;
  return false;
}

export function friendlyNetworkError(err, fallback = "Cannot reach the server. Check that the backend is running, then try again.") {
  const message = String(err?.message || "");
  if (!message || looksTechnical(message)) return fallback;
  return message;
}

export function friendlyApiMessage({
  status,
  json,
  text,
  fallback = "Something went wrong. Please try again.",
} = {}) {
  const serverMessage = json?.message || json?.detail || "";
  if (/^forbidden/i.test(String(serverMessage))) {
    return "You do not have permission to do that.";
  }
  if (serverMessage && !looksTechnical(serverMessage)) {
    return serverMessage;
  }

  if (status === 400) return fallback || "The request was invalid. Check the form and try again.";
  if (status === 401) return "Please sign in to continue.";
  if (status === 403) return "You do not have permission to do that.";
  if (status === 404) return fallback || "The requested item was not found.";
  if (status === 409) return "That record already exists.";
  if (status === 413) return "The upload is too large. Use a smaller file and try again.";
  if (status === 429) return "Too many requests. Wait a moment and try again.";
  if (status === 502 || status === 503) {
    return "The service is unavailable right now. Try again shortly.";
  }

  if (text && !looksTechnical(text) && text.length < 180) return text;
  return fallback;
}

export async function readApiError(res, fallback) {
  const text = await res.text().catch(() => "");
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  return {
    json,
    text,
    message: friendlyApiMessage({
      status: res.status,
      json,
      text,
      fallback,
    }),
  };
}
