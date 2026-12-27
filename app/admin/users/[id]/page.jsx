"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { AdminCard, AdminEmpty, AdminError, AdminLoading } from "@/components/AdminStates";
import { formatDate, formatMoney, formatMoneyList } from "@/lib/adminApi";
import { useAdminData } from "@/lib/useAdminData";

export default function AdminUserDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { data, error, loading, reload } = useAdminData(id ? `/api/admin/users/${id}` : "/api/admin/users");

  if (!id) return <AdminEmpty message="That user could not be found." />;
  if (loading) return <AdminLoading label="Loading user..." />;
  if (error) return <AdminError message={error} onRetry={reload} />;
  if (!data?.user) return <AdminEmpty message="That user could not be found." />;

  const { user, businessProfile, invoices } = data;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/users" className="text-sm text-blue-600 hover:underline">← Back to users</Link>
        <h2 className="text-2xl font-semibold text-gray-900 mt-2">{user.name}</h2>
        <p className="text-sm text-gray-500">{user.email}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminCard title="Joined" value={formatDate(user.createdAt)} />
        <AdminCard title="Invoices" value={user.invoiceCount} hint={`${user.paidCount} paid`} />
        <AdminCard title="Collected" value={formatMoneyList(user.payments, "paidAmount")} />
        <AdminCard title="Outstanding" value={formatMoneyList(user.payments, "outstandingAmount")} />
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-3">Business profile</h3>
        {businessProfile ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
            <div><span className="text-gray-500">Business:</span> {businessProfile.businessName || "—"}</div>
            <div><span className="text-gray-500">Email:</span> {businessProfile.email || "—"}</div>
            <div><span className="text-gray-500">Phone:</span> {businessProfile.phone || "—"}</div>
            <div><span className="text-gray-500">Tax ID:</span> {businessProfile.taxId || "—"}</div>
            <div className="md:col-span-2"><span className="text-gray-500">Address:</span> {businessProfile.address || "—"}</div>
          </div>
        ) : (
          <p className="text-sm text-gray-500">This user has not saved a business profile yet.</p>
        )}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Invoices and payments</h3>
        </div>
        {invoices.length === 0 ? (
          <div className="p-5">
            <AdminEmpty message="This user has not created any invoices yet." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Issued</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-900">{invoice.invoiceNumber}</td>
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
      </section>
    </div>
  );
}
