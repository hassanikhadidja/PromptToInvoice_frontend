"use client";

import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { AdminCard, AdminEmpty, AdminError, AdminLoading } from "@/components/AdminStates";
import { formatDate, formatMoney, formatMoneyList } from "@/lib/adminApi";
import { useAdminData } from "@/lib/useAdminData";

export default function AdminPaymentsPage() {
  const { data, error, loading, reload } = useAdminData("/api/admin/payments");

  if (loading) return <AdminLoading label="Loading payments..." />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data) return <AdminEmpty message="No payment data is available yet." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Payments</h2>
        <p className="text-sm text-gray-500 mt-1">
          Collected and outstanding invoice payments across every user. PromptToInvoice does not currently charge users a subscription, so these totals come from the invoices they issue.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AdminCard title="Collected" value={formatMoneyList(data.payments, "paidAmount")} hint={`${data.paidCount} paid invoices`} />
        <AdminCard title="Unpaid" value={formatMoneyList(data.payments, "unpaidAmount")} hint={`${data.unpaidCount} unpaid invoices`} />
        <AdminCard title="Overdue" value={formatMoneyList(data.payments, "overdueAmount")} hint={`${data.overdueCount} overdue invoice${data.overdueCount === 1 ? "" : "s"}`} />
      </div>

      <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Payments by user</h3>
        </div>
        {data.byUser.length === 0 ? (
          <div className="p-5"><AdminEmpty message="No users yet." /></div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Unpaid</th>
                <th className="px-4 py-3">Overdue</th>
                <th className="px-4 py-3">Collected</th>
                <th className="px-4 py-3">Outstanding</th>
              </tr>
            </thead>
            <tbody>
              {data.byUser.map((user) => (
                <tr key={user.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${user.id}`} className="font-medium text-blue-700 hover:underline">
                      {user.name}
                    </Link>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-4 py-3">{user.paidCount}</td>
                  <td className="px-4 py-3">{user.unpaidCount}</td>
                  <td className="px-4 py-3">{user.overdueCount}</td>
                  <td className="px-4 py-3">{formatMoneyList(user.payments, "paidAmount")}</td>
                  <td className="px-4 py-3">{formatMoneyList(user.payments, "outstandingAmount")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <PaymentList title="Recent paid invoices" invoices={data.recentPaid} empty="No paid invoices yet." />
        <PaymentList title="Outstanding invoices" invoices={data.outstanding} empty="No unpaid or overdue invoices." />
      </div>
    </div>
  );
}

function PaymentList({ title, invoices, empty }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-gray-900 mb-4">{title}</h3>
      {invoices.length === 0 ? (
        <AdminEmpty message={empty} />
      ) : (
        <div className="space-y-3">
          {invoices.map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-3">
              <div>
                <div className="font-medium text-gray-900">{invoice.invoiceNumber}</div>
                <div className="text-xs text-gray-500">
                  {invoice.owner?.name || invoice.owner?.email} · {formatDate(invoice.createdAt)}
                </div>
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
  );
}
