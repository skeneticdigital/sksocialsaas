import { useEffect, useState } from 'react';
import { CheckCircle2, Crown, Loader2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { workspaceService } from '../services/workspaceService';

export default function BillingPage() {
  const { subscription } = useAuth();
  const [plans, setPlans] = useState([]);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    workspaceService
      .listPlans()
      .then((res) => setPlans(res.data.plans || []))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectPlan = (plan) => {
    setNotice(
      `Razorpay checkout for ${plan.name} (${billingCycle}) is ready once RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are added to backend/.env.`
    );
  };

  return (
    <DashboardLayout
      title="Subscription & Billing"
      subtitle="Manage your Skenetic Social AI plan, monthly/yearly billing, and AI credit limits."
      actions={
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {['monthly', 'yearly'].map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBillingCycle(cycle)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                billingCycle === cycle
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {cycle}
            </button>
          ))}
        </div>
      }
    >
      {subscription && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-premium">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-400">
              <Crown className="h-4 w-4" /> Current Active Plan
            </div>
            <h2 className="mt-1 text-2xl font-extrabold">
              {subscription.plan_name}{' '}
              <span className="text-sm font-semibold capitalize text-gold-300">
                ({subscription.status})
              </span>
            </h2>
            <p className="mt-1 text-xs text-navy-100">
              {subscription.ai_content_limit} AI posts · {subscription.ai_poster_limit} AI posters ·{' '}
              {subscription.business_profile_limit} business profile(s)
            </p>
          </div>
          <div className="text-right text-xs text-navy-200">
            Valid until: {new Date(subscription.ends_at).toLocaleDateString('en-IN')}
          </div>
        </div>
      )}

      {notice && (
        <div className="mb-6 rounded-xl border border-gold-300 bg-gold-50 p-4 text-xs font-semibold text-navy-900">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-navy-900" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = subscription?.plan_slug === plan.slug;
            const price = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
            const features = Array.isArray(plan.features_json)
              ? plan.features_json
              : typeof plan.features_json === 'string'
                ? JSON.parse(plan.features_json || '[]')
                : [];

            return (
              <div
                key={plan.id}
                className={`card-premium flex flex-col justify-between p-6 ${
                  plan.slug === 'professional' ? 'ring-2 ring-gold-400' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-navy-900">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{plan.description}</p>
                  <p className="mt-4 text-3xl font-extrabold text-navy-900">
                    ₹{Number(price).toLocaleString('en-IN')}
                    <span className="text-xs font-medium text-slate-500">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`mt-6 w-full ${
                    plan.slug === 'professional' ? 'btn-gold' : 'btn-primary'
                  }`}
                >
                  {isCurrent ? 'Renew Plan' : `Upgrade to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
