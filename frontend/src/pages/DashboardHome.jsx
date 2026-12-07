import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CalendarClock,
  CheckCircle2,
  Zap,
  Building2,
  Plus,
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
import DashboardLayout from '../layouts/DashboardLayout';
import { businessService } from '../services/businessService';

export default function DashboardHome() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    businessService
      .getOverview()
      .then((res) => setOverview(res.data))
      .catch((err) => setError(err.message || 'Failed to load dashboard metrics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard Overview" subtitle="Real-time AI marketing workspace">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
        </div>
      </DashboardLayout>
    );
  }

  const kpis = overview?.kpis || {};
  const credits = overview?.credits || {
    contentUsed: 0,
    contentLimit: 30,
    posterUsed: 0,
    posterLimit: 10,
  };
  const businesses = overview?.businesses || [];
  const platformActivity = overview?.platformActivity || [];

  const contentPct = Math.min(100, Math.round((credits.contentUsed / Math.max(1, credits.contentLimit)) * 100));
  const posterPct = Math.min(100, Math.round((credits.posterUsed / Math.max(1, credits.posterLimit)) * 100));

  const statCards = [
    {
      label: 'Total Generated Posts',
      value: kpis.totalGeneratedPosts ?? 0,
      sub: `${kpis.totalGeneratedPosters ?? 0} AI posters created`,
      icon: FileText,
    },
    {
      label: 'Monthly AI Credits',
      value: `${credits.contentUsed} / ${credits.contentLimit}`,
      sub: `Posters: ${credits.posterUsed} / ${credits.posterLimit}`,
      icon: Zap,
    },
    {
      label: 'Scheduled Posts',
      value: kpis.scheduledPosts ?? 0,
      sub: `${kpis.draftPosts ?? 0} saved drafts`,
      icon: CalendarClock,
    },
    {
      label: 'Published Posts',
      value: kpis.publishedPosts ?? 0,
      sub: `${kpis.failedPosts ?? 0} failed`,
      icon: CheckCircle2,
    },
  ];

  return (
    <DashboardLayout
      title="Dashboard Overview"
      subtitle="Monitor your brands, AI credits, and social media activity."
      actions={
        <Link to="/dashboard/businesses" className="btn-gold text-xs py-2 px-3.5">
          <Plus className="h-4 w-4" />
          Add Business
        </Link>
      }
    >
      {error && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Onboarding Banner if no business profiles */}
      {businesses.length === 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-premium">
          <div>
            <span className="inline-block rounded-full bg-gold-400/20 px-3 py-1 text-xs font-semibold text-gold-300">
              Step 1: Brand Setup
            </span>
            <h2 className="mt-2 text-xl font-bold">Create your first Business Profile</h2>
            <p className="mt-1 text-sm text-navy-100">
              Add your business name, category, target audience, and brand colors so AI generates
              on-brand posts and posters.
            </p>
          </div>
          <Link to="/dashboard/businesses" className="btn-gold">
            <Building2 className="h-4 w-4" />
            Create Business Profile
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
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

      {/* Charts & Brand Summary */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Platform Activity Chart */}
        <div className="card-premium p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">Platform-wise Content Activity</h3>
              <p className="text-xs text-slate-500">Real generated post counts per social platform</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformActivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="platform" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="posts" fill="#092143" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Credits & Brands */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card-premium p-6">
            <h3 className="text-base font-bold text-navy-900">AI Credit Consumption</h3>
            <p className="text-xs text-slate-500">Billing period: {credits.billingPeriod}</p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700">
                  <span>AI Content Generations</span>
                  <span>
                    {credits.contentUsed} / {credits.contentLimit}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-navy-900 transition-all"
                    style={{ width: `${contentPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700">
                  <span>AI Poster Generations</span>
                  <span>
                    {credits.posterUsed} / {credits.posterLimit}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gold-400 transition-all"
                    style={{ width: `${posterPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card-premium p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-navy-900">Your Business Profiles</h3>
              <Link
                to="/dashboard/businesses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
              >
                Manage <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {businesses.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                No business profiles yet. Create one to personalize your AI content.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {businesses.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: b.primary_color || '#092143' }}
                      />
                      <div className="truncate">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {b.business_name}
                        </p>
                        <p className="truncate text-xs text-slate-500">{b.business_category}</p>
                      </div>
                    </div>
                    {Boolean(b.is_default) && (
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-bold text-navy-900">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
