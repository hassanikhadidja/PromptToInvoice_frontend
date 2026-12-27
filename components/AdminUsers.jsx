"use client";

import React, { useCallback, useEffect, useState } from "react";
import { dashboardStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";
import { friendlyNetworkError, readApiError } from "@/lib/apiError";
import { notifyUnauthorized } from "@/lib/authSession";
import { API_BASE } from "@/lib/apiBase";

function formatDate(dateInput) {
  if (!dateInput) return "—";
  const d = dateInput instanceof Date ? dateInput : new Date(String(dateInput));
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsers() {
  const { getToken, isSignedIn } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async ({ showSpinner = true } = {}) => {
    if (showSpinner) setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.status === 401) {
        notifyUnauthorized();
        return;
      }

      if (!res.ok) {
        const { message } = await readApiError(res, "Could not load users.");
        setError(message);
        setUsers([]);
        return;
      }

      const data = await res.json().catch(() => ({}));
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err) {
      setError(
        friendlyNetworkError(
          err,
          "Cannot reach the server. Check that the backend is running, then try again."
        )
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;

    async function loadInitialUsers() {
      try {
        const token = await getToken();
        const res = await fetch(`${API_BASE}/api/admin/users`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (cancelled) return;

        if (res.status === 401) {
          notifyUnauthorized();
          return;
        }

        if (!res.ok) {
          const { message } = await readApiError(res, "Could not load users.");
          if (!cancelled) {
            setError(message);
            setUsers([]);
          }
          return;
        }

        const data = await res.json().catch(() => ({}));
        if (!cancelled) {
          setUsers(Array.isArray(data.users) ? data.users : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            friendlyNetworkError(
              err,
              "Cannot reach the server. Check that the backend is running, then try again."
            )
          );
          setUsers([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitialUsers();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, getToken]);

  return (
    <div className={dashboardStyles.pageContainer}>
      <div className={dashboardStyles.headerContainer}>
        <h1 className={dashboardStyles.headerTitle}>Users</h1>
        <p className={dashboardStyles.headerSubtitle}>
          Company owner accounts registered on PromptToInvoice.
        </p>
      </div>

      <div className={dashboardStyles.cardContainerOverflow}>
        <div className={dashboardStyles.tableHeader}>
          <div className={dashboardStyles.tableHeaderContent}>
            <div>
              <h2 className={dashboardStyles.tableTitle}>All users</h2>
              <p className={dashboardStyles.tableSubtitle}>
                {loading ? "Loading users..." : `${users.length} company owner${users.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadUsers()}
              className={dashboardStyles.tableActionButton}
            >
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="px-6 py-4 text-sm text-red-600">{error}</div>
        )}

        {loading ? (
          <div className={dashboardStyles.emptyState}>
            <p className={dashboardStyles.emptyStateMessage}>Loading users...</p>
          </div>
        ) : users.length === 0 && !error ? (
          <div className={dashboardStyles.emptyState}>
            <p className={dashboardStyles.emptyStateMessage}>No company owners yet.</p>
          </div>
        ) : (
          <div className={dashboardStyles.tableContainer}>
            <table className={dashboardStyles.table}>
              <thead className={dashboardStyles.tableHead}>
                <tr>
                  <th className={dashboardStyles.tableHeaderCell}>Name</th>
                  <th className={dashboardStyles.tableHeaderCell}>Email</th>
                  <th className={dashboardStyles.tableHeaderCell}>Business</th>
                  <th className={dashboardStyles.tableHeaderCell}>Invoices</th>
                  <th className={dashboardStyles.tableHeaderCell}>Joined</th>
                </tr>
              </thead>
              <tbody className={dashboardStyles.tableBody}>
                {users.map((user) => (
                  <tr key={user.id} className={dashboardStyles.tableRow}>
                    <td className={dashboardStyles.tableCell}>
                      <div className={dashboardStyles.clientInfo}>{user.name || "—"}</div>
                    </td>
                    <td className={dashboardStyles.tableCell}>
                      <div className={dashboardStyles.clientSubInfo}>{user.email}</div>
                    </td>
                    <td className={dashboardStyles.tableCell}>
                      {user.businessName || "—"}
                    </td>
                    <td className={dashboardStyles.tableCell}>
                      {user.invoiceCount ?? 0}
                    </td>
                    <td className={dashboardStyles.tableCell}>
                      <div className={dashboardStyles.dateCell}>
                        {formatDate(user.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
