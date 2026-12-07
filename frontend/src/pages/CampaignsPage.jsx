import { useEffect, useState } from 'react';
import { Plus, Trash2, Megaphone, Loader2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { workspaceService } from '../services/workspaceService';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    objective: 'Brand Awareness',
    description: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    status: 'active',
  });
  const [saving, setSaving] = useState(false);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const res = await workspaceService.listCampaigns();
      setCampaigns(res.data.campaigns || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await workspaceService.createCampaign(form);
      setForm({ ...form, name: '', description: '' });
      await loadCampaigns();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await workspaceService.deleteCampaign(id);
    await loadCampaigns();
  };

  return (
    <DashboardLayout
      title="Campaign Manager"
      subtitle="Plan multi-platform marketing campaigns, objectives, and schedules."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="card-premium p-6 space-y-4 lg:col-span-4">
          <h3 className="text-base font-bold text-navy-900">Create Campaign</h3>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Campaign name"
            className="input-field"
          />
          <input
            type="text"
            value={form.objective}
            onChange={(e) => setForm({ ...form, objective: e.target.value })}
            placeholder="Objective (e.g. Sales, Leads)"
            className="input-field"
          />
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Campaign description"
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="input-field"
            />
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-gold w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create Campaign
          </button>
        </form>

        <div className="space-y-4 lg:col-span-8">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="card-premium p-8 text-center text-sm text-slate-500">
              No campaigns created yet.
            </div>
          ) : (
            campaigns.map((c) => (
              <div key={c.id} className="card-premium flex items-start justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-navy-900" />
                    <h4 className="text-base font-bold text-navy-900">{c.name}</h4>
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-navy-900">
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    Objective: {c.objective} · {String(c.start_date).slice(0, 10)} to{' '}
                    {String(c.end_date).slice(0, 10)}
                  </p>
                  {c.description && <p className="mt-2 text-xs text-slate-600">{c.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
