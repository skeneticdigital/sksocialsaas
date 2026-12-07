import { useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { adminService } from '../services/adminService';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '20',
    maxUses: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await adminService.listCoupons();
      setCoupons(res.data.coupons || []);
    } catch (err) {
      setError(err.message || 'Failed to load coupons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await adminService.createCoupon(form);
      setForm({ code: '', discountType: 'percentage', discountValue: '20', maxUses: '' });
      setMessage('Promotional coupon created.');
      await loadCoupons();
    } catch (err) {
      setError(err.message || 'Could not create coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await adminService.deleteCoupon(id);
    await loadCoupons();
  };

  return (
    <AdminLayout
      title="Promotional Coupons"
      subtitle="Create and manage discount codes for Skenetic Social AI subscriptions."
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

      <div className="card-premium mb-6 p-6">
        <h3 className="text-base font-bold text-navy-900">Create New Coupon</h3>
        <form onSubmit={handleCreate} className="mt-4 grid gap-4 sm:grid-cols-5">
          <input
            type="text"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="CODE (e.g. LAUNCH20)"
            className="input-field uppercase"
          />
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="input-field"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
          <input
            type="number"
            required
            min="1"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            placeholder="Value"
            className="input-field"
          />
          <input
            type="number"
            min="1"
            value={form.maxUses}
            onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
            placeholder="Max uses (optional)"
            className="input-field"
          />
          <button type="submit" disabled={saving} className="btn-gold">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create
          </button>
        </form>
      </div>

      <div className="card-premium overflow-hidden">
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
          </div>
        ) : coupons.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No coupons created yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Usage</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-mono font-bold text-navy-900">{c.code}</td>
                  <td className="px-5 py-3">
                    {c.discount_type === 'percentage'
                      ? `${c.discount_value}% OFF`
                      : `₹${c.discount_value} OFF`}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {c.used_count} / {c.max_uses || 'Unlimited'}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
