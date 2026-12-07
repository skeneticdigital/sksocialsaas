import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { adminService } from '../services/adminService';

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await adminService.listPlans();
      setPlans(res.data.plans || []);
    } catch (err) {
      setError(err.message || 'Failed to load plans.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const updateField = (id, field, value) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleSave = async (plan) => {
    setSavingId(plan.id);
    setMessage('');
    setError('');
    try {
      await adminService.updatePlan(plan.id, {
        name: plan.name,
        description: plan.description,
        priceMonthly: Number(plan.price_monthly),
        priceYearly: Number(plan.price_yearly),
        aiContentLimit: Number(plan.ai_content_limit),
        aiPosterLimit: Number(plan.ai_poster_limit),
        businessProfileLimit: Number(plan.business_profile_limit),
        isActive: Boolean(plan.is_active),
      });
      setMessage(`"${plan.name}" plan updated successfully.`);
    } catch (err) {
      setError(err.message || 'Could not update plan.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminLayout
      title="Subscription Plans & AI Limits"
      subtitle="Configure pricing and monthly AI credit limits for Starter, Professional, and Agency plans."
    >
      {message && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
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
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="card-premium p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-navy-900">{plan.name}</h3>
                <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                  {plan.slug}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Monthly (₹)
                  </label>
                  <input
                    type="number"
                    value={plan.price_monthly}
                    onChange={(e) => updateField(plan.id, 'price_monthly', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Yearly (₹)
                  </label>
                  <input
                    type="number"
                    value={plan.price_yearly}
                    onChange={(e) => updateField(plan.id, 'price_yearly', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    AI Posts
                  </label>
                  <input
                    type="number"
                    value={plan.ai_content_limit}
                    onChange={(e) => updateField(plan.id, 'ai_content_limit', e.target.value)}
                    className="input-field px-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Posters
                  </label>
                  <input
                    type="number"
                    value={plan.ai_poster_limit}
                    onChange={(e) => updateField(plan.id, 'ai_poster_limit', e.target.value)}
                    className="input-field px-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Brands
                  </label>
                  <input
                    type="number"
                    value={plan.business_profile_limit}
                    onChange={(e) => updateField(plan.id, 'business_profile_limit', e.target.value)}
                    className="input-field px-2.5"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={savingId === plan.id}
                onClick={() => handleSave(plan)}
                className="btn-primary w-full"
              >
                {savingId === plan.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Plan Limits
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
