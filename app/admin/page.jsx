"use client";

import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { AdminCard, AdminEmpty, AdminError, AdminLoading } from "@/components/AdminStates";
import { formatDate, formatMoney, formatMoneyList } from "@/lib/adminApi";
import { useAdminData } from "@/lib/useAdminData";

export default function AdminOverviewPage() {
  const { data, error, loading, reload } = useAdminData("/api/admin/overview");

  if (loading) return <AdminLoading label="Loading platform overview..." />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return <AdminEmpty message="No admin data is available yet." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Overview</h2>
        <p className="text-sm text-gray-500 mt-1">
          A snapshot of every PromptToInvoice account, invoice, and payment.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminCard title="Users" value={data.userCount} hint={`${data.newUsersThisWeek} joined this week`} />
        <AdminCard title="Invoices" value={data.invoiceCount} hint={`${data.usersWithInvoices} users have created invoices`} />
        <AdminCard title="Collected" value={formatMoneyList(data.payments, "paidAmount")} hint={`${data.paidCount} paid invoices`} />
        <AdminCard title="Outstanding" value={formatMoneyList(data.payments, "outstandingAmount")} hint={`${data.unpaidCount + data.overdueCount} unpaid or overdue`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent users</h3>
            <Link href="/admin/users" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {data.recentUsers.length === 0 ? (
            <AdminEmpty message="No platform users yet." />
          ) : (
            <div className="space-y-3">
              {data.recentUsers.map((user) => (
                <Link
                  key={user.id}
                  href={`/admin/users/${user.id}`}
                  className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-3 hover:bg-gray-50"
                >
                  <div>
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <div>{user.invoiceCount} invoices</div>
                    <div>{formatDate(user.createdAt)}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent payments</h3>
            <Link href="/admin/payments" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {data.recentPayments.length === 0 ? (
            <AdminEmpty message="No paid invoices yet." />
          ) : (
            <div className="space-y-3">
              {data.recentPayments.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-3">
                  <div>
                    <div className="font-medium text-gray-900">{invoice.invoiceNumber}</div>
                    <div className="text-xs text-gray-500">{invoice.owner?.name || invoice.owner?.email}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{formatMoney(invoice.total, invoice.currency)}</div>
                    <StatusBadge status={invoice.status} size="small" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
