import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  IndianRupee,
  Zap,
  Loader2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import AdminLayout from '../layouts/AdminLayout';
import { adminService } from '../services/adminService';

export default function AdminDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || 'Failed to load admin overview.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Admin Overview" subtitle="Platform-wide metrics and activity">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
        </div>
      </AdminLayout>
    );
  }

  const kpis = data?.kpis || {};
  const recentUsers = data?.recentUsers || [];
  const planBreakdown = data?.planBreakdown || [];

  const cards = [
    {
      label: 'Total Users',
      value: kpis.totalUsers ?? 0,
      sub: `${kpis.customers ?? 0} customers · ${kpis.agencies ?? 0} agencies`,
      icon: Users,
    },
    {
      label: 'Active Subscriptions',
      value: kpis.activeSubscriptions ?? 0,
      sub: `${kpis.expiredSubscriptions ?? 0} expired`,
      icon: CheckCircle2,
    },
    {
      label: 'Total Revenue',
      value: `₹${Number(kpis.totalRevenue || 0).toLocaleString('en-IN')}`,
      sub: `${kpis.paidPayments ?? 0} paid invoices`,
      icon: IndianRupee,
    },
    {
      label: 'AI Credits Used',
      value: kpis.totalAiCredits ?? 0,
      sub: 'Across all workspaces',
      icon: Zap,
    },
  ];

  return (
    <AdminLayout
      title="Admin Overview"
      subtitle="Monitor users, subscriptions, revenue, and AI usage across Skenetic Social AI."
      actions={
        <Link to="/admin/users" className="btn-gold text-xs py-2 px-3.5">
          Manage Users
        </Link>
      }
    >
      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-premium p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Subscribers by Plan */}
        <div className="card-premium p-6 lg:col-span-6">
          <h3 className="text-base font-bold text-navy-900">Active Subscribers by Plan</h3>
          <p className="text-xs text-slate-500">Real-time distribution across Starter, Professional &amp; Agency</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="subscribers" fill="#092143" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Users */}
        <div className="card-premium p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">Recent Users &amp; Agencies</h3>
              <p className="text-xs text-slate-500">Latest registered accounts</p>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
            >
              View All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {recentUsers.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">No users registered yet.</p>
            ) : (
              recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{u.full_name}</p>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-navy-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-navy-900">
                      {u.role}
                    </span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
