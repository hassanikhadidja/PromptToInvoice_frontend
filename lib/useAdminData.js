"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { adminFetch } from "@/lib/adminApi";

export function useAdminData(path) {
  const { getToken } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const next = await adminFetch(path, token);
      setData(next);
    } catch (err) {
      setData(null);
      setError(err.message || "Could not load admin data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [getToken, path]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      setError("");
      try {
        const token = await getToken();
        const next = await adminFetch(path, token);
        if (!cancelled) setData(next);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(err.message || "Could not load admin data. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [getToken, path]);

  return { data, error, loading, reload: load };
}
