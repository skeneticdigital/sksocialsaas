import { useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { adminService } from '../services/adminService';

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .listSubscriptions()
      .then((res) => {
        setSubscriptions(res.data.subscriptions || []);
        setPayments(res.data.payments || []);
      })
      .catch((err) => setError(err.message || 'Failed to load subscriptions.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Subscriptions & Payments"
      subtitle="Track active customer subscriptions, trials, expirations, and Razorpay invoices."
    >
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-navy-900" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card-premium overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-navy-900">Active &amp; Trial Subscriptions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Plan</th>
                    <th className="px-5 py-3">Billing</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subscriptions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                        No subscriptions found.
                      </td>
                    </tr>
                  ) : (
                    subscriptions.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3">
                          <p className="font-semibold text-navy-900">{s.full_name}</p>
                          <p className="text-xs text-slate-500">{s.email}</p>
                        </td>
                        <td className="px-5 py-3 font-medium text-navy-900">{s.plan_name}</td>
                        <td className="px-5 py-3 capitalize text-xs text-slate-600">
                          {s.billing_cycle}
                        </td>
                        <td className="px-5 py-3">
                          <span className="rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold capitalize text-navy-900">
                            {s.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-600">
                          {new Date(s.ends_at).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card-premium overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-navy-900">Payment Records</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Invoice</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Plan</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                        No Razorpay payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-5 py-3 font-mono text-xs">{p.invoice_number}</td>
                        <td className="px-5 py-3">{p.full_name}</td>
                        <td className="px-5 py-3">{p.plan_name}</td>
                        <td className="px-5 py-3 font-semibold">₹{p.final_amount}</td>
                        <td className="px-5 py-3 capitalize">{p.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
