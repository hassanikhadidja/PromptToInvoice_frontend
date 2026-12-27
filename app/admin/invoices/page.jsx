"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { AdminEmpty, AdminError, AdminLoading } from "@/components/AdminStates";
import { formatDate, formatMoney } from "@/lib/adminApi";
import { useAdminData } from "@/lib/useAdminData";

const STATUSES = ["all", "paid", "unpaid", "overdue", "draft"];

export default function AdminInvoicesPage() {
  const { data, error, loading, reload } = useAdminData("/api/admin/invoices");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const invoices = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    const query = search.trim().toLowerCase();
    return list.filter((invoice) => {
      if (status !== "all" && invoice.status !== status) return false;
      if (!query) return true;
      return [
        invoice.invoiceNumber,
        invoice.clientName,
        invoice.clientEmail,
        invoice.owner?.name,
        invoice.owner?.email,
        invoice.fromBusinessName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [data, search, status]);

  if (loading) return <AdminLoading label="Loading invoices..." />;
  if (error) return <AdminError message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Invoices</h2>
        <p className="text-sm text-gray-500 mt-1">Every invoice created by platform users.</p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice, client, or user"
          className="w-full lg:w-80 rounded-xl border border-gray-300 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
                status === item ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-600"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {invoices.length === 0 ? (
        <AdminEmpty message="No invoices match this filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{invoice.invoiceNumber}</td>
                  <td className="px-4 py-3">
                    {invoice.owner?.id ? (
                      <Link href={`/admin/users/${invoice.owner.id}`} className="text-blue-700 hover:underline">
                        {invoice.owner.name || invoice.owner.email}
                      </Link>
                    ) : (
                      "—"
                    )}
                    <div className="text-xs text-gray-500">{invoice.owner?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{invoice.clientName || "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{invoice.issueDate || formatDate(invoice.createdAt)}</td>
                  <td className="px-4 py-3 text-gray-700">{formatMoney(invoice.total, invoice.currency)}</td>
                  <td className="px-4 py-3"><StatusBadge status={invoice.status} size="small" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
