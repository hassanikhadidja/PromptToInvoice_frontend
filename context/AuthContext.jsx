"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { friendlyNetworkError, readApiError } from "@/lib/apiError";
import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/authSession";
import { API_BASE } from "@/lib/apiBase";
const TOKEN_KEY = "token";

const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore storage errors */
  }
}

export function AuthProvider({ children }) {
  // Start null on both server and client render to avoid a hydration
  // mismatch (localStorage isn't available during server rendering); the
  // real stored token is picked up in the effect below, right before the
  // existing "validate against /api/auth/me" effect runs.
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [authError, setAuthError] = useState(null);

  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    setAuthError(null);
    writeStoredToken(null);
  }, []);

  useEffect(() => {
    setToken(readStoredToken());
    setHydrated(true);
  }, []);

  const validateToken = useCallback(async (currentToken) => {
    if (!currentToken) {
      setUser(null);
      setAuthError(null);
      setIsLoaded(true);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setUser(data.user);
        setAuthError(null);
        return;
      }

      if (res.status === 401 || res.status === 403 || res.status === 404) {
        clearSession();
        return;
      }

      setUser(null);
      setAuthError(data.message || "Could not verify your session. Please try again.");
    } catch (err) {
      setUser(null);
      setAuthError(
        friendlyNetworkError(
          err,
          "Cannot reach the server. Check that the backend is running, then try again."
        )
      );
    } finally {
      setIsLoaded(true);
    }
  }, [clearSession]);

  // Validate the stored token on load / whenever it changes.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    async function loadMe() {
      if (cancelled) return;
      if (!user) setIsLoaded(false);
      await validateToken(token);
    }

    loadMe();
    return () => {
      cancelled = true;
    };
  }, [token, hydrated, validateToken]);

  useEffect(() => {
    function onUnauthorized() {
      clearSession();
      setIsLoaded(true);
    }

    function onStorage(event) {
      if (event.key !== TOKEN_KEY) return;
      setToken(event.newValue);
      if (!event.newValue) {
        setUser(null);
        setAuthError(null);
      }
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
      window.removeEventListener("storage", onStorage);
    };
  }, [clearSession]);

  const applySession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    writeStoredToken(nextToken);
    setUser(nextUser || null);
    setAuthError(null);
    setIsLoaded(true);
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: String(name || "").trim(),
            email: String(email || "").trim(),
            password,
          }),
        });
        if (!res.ok) {
          const { message } = await readApiError(res, "Registration failed. Please try again.");
          return { ok: false, error: message };
        }
        const data = await res.json().catch(() => ({}));
        if (!data.success) {
          return { ok: false, error: data.message || "Registration failed. Please try again." };
        }
        applySession(data.token, data.user);
        return { ok: true, user: data.user };
      } catch (err) {
        return { ok: false, error: friendlyNetworkError(err, "Cannot reach the server. Check that the backend is running, then try again.") };
      }
    },
    [applySession]
  );

  const login = useCallback(
    async ({ email, password }) => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: String(email || "").trim(),
            password,
          }),
        });
        if (!res.ok) {
          const { message } = await readApiError(res, "Login failed. Please try again.");
          return { ok: false, error: message };
        }
        const data = await res.json().catch(() => ({}));
        if (!data.success) {
          return { ok: false, error: data.message || "Login failed. Please try again." };
        }
        applySession(data.token, data.user);
        return { ok: true, user: data.user };
      } catch (err) {
        return { ok: false, error: friendlyNetworkError(err, "Cannot reach the server. Check that the backend is running, then try again.") };
      }
    },
    [applySession]
  );

  const logout = useCallback(() => {
    clearSession();
    setIsLoaded(true);
  }, [clearSession]);

  const retryAuth = useCallback(async () => {
    setIsLoaded(false);
    await validateToken(token || readStoredToken());
  }, [token, validateToken]);

  // Clerk-compatible: accepts (and ignores) an options arg, returns a promise.
  const getToken = useCallback(async () => token || readStoredToken(), [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoaded,
      authError,
      isSignedIn: Boolean(token && user),
      isAdmin: user?.role === "admin",
      getToken,
      login,
      register,
      logout,
      retryAuth,
      signOut: logout,
    }),
    [user, token, isLoaded, authError, getToken, login, register, logout, retryAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}

// Drop-in replacements for the Clerk <SignedIn> / <SignedOut> components.
export function SignedIn({ children }) {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <>{children}</> : null;
}

export function SignedOut({ children }) {
  const { isSignedIn, isLoaded } = useAuth();
  return isLoaded && !isSignedIn ? <>{children}</> : null;
}
