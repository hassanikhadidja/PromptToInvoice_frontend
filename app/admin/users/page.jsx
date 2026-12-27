"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminEmpty, AdminError, AdminLoading } from "@/components/AdminStates";
import { formatDate, formatMoneyList } from "@/lib/adminApi";
import { useAdminData } from "@/lib/useAdminData";

export default function AdminUsersPage() {
  const { data, error, loading, reload } = useAdminData("/api/admin/users");
  const [search, setSearch] = useState("");

  const users = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    const query = search.trim().toLowerCase();
    if (!query) return list;
    return list.filter((user) =>
      [user.name, user.email, user.businessName].join(" ").toLowerCase().includes(query)
    );
  }, [data, search]);

  if (loading) return <AdminLoading label="Loading users..." />;
  if (error) return <AdminError message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Users</h2>
          <p className="text-sm text-gray-500 mt-1">Every account on the platform, with invoice and payment totals.</p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or business"
          className="w-full sm:w-72 rounded-xl border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      {users.length === 0 ? (
        <AdminEmpty message="No users match this search." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Invoices</th>
                <th className="px-4 py-3">Collected</th>
                <th className="px-4 py-3">Outstanding</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${user.id}`} className="font-medium text-blue-700 hover:underline">
                      {user.name}
                    </Link>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.businessName || "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3 text-gray-700">{user.invoiceCount}</td>
                  <td className="px-4 py-3 text-gray-700">{formatMoneyList(user.payments, "paidAmount")}</td>
                  <td className="px-4 py-3 text-gray-700">{formatMoneyList(user.payments, "outstandingAmount")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
