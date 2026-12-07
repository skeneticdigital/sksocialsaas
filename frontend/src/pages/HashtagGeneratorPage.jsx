import { useState } from 'react';
import { Copy, Check, Hash, Loader2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { workspaceService } from '../services/workspaceService';

export default function HashtagGeneratorPage() {
  const [form, setForm] = useState({
    businessCategory: 'Restaurant & Cafe',
    topic: 'Weekend Iced Coffee Offer',
    platform: 'instagram',
    targetAudience: 'Coffee lovers & students',
    location: 'Chennai',
  });
  const [result, setResult] = useState({
    popular: ['#Trending', '#InstaGood', '#ExplorePage', '#CoffeeLovers', '#Marketing'],
    niche: ['#SpecialtyCoffee', '#IcedLatteTime', '#CafeVibes', '#BrewedFresh'],
    local: ['#ChennaiCafe', '#ChennaiFoodie', '#ChennaiBusiness', '#NammaChennai'],
    industry: ['#RestaurantMarketing', '#CafeOwner', '#SmallBusinessIndia', '#Foodstagram'],
  });
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await workspaceService.generateHashtags(form);
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  const copyAll = () => {
    const all = [
      ...(result.popular || []),
      ...(result.niche || []),
      ...(result.local || []),
      ...(result.industry || []),
    ].join(' ');
    navigator.clipboard.writeText(all);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const groups = [
    { title: 'Popular Hashtags', items: result.popular || [] },
    { title: 'Niche Hashtags', items: result.niche || [] },
    { title: 'Local Hashtags', items: result.local || [] },
    { title: 'Industry-Specific', items: result.industry || [] },
  ];

  return (
    <DashboardLayout
      title="AI Hashtag Generator"
      subtitle="Generate Popular, Niche, Local, and Industry-specific hashtags for maximum reach."
      actions={
        <button type="button" onClick={copyAll} className="btn-gold text-xs py-2 px-3.5">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied All!' : 'Copy All Hashtags'}
        </button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleGenerate} className="card-premium p-6 space-y-4 lg:col-span-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Post Topic *</label>
            <input
              type="text"
              required
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Business Category</label>
            <input
              type="text"
              value={form.businessCategory}
              onChange={(e) => setForm({ ...form, businessCategory: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Platform</label>
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="input-field"
            >
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="linkedin">LinkedIn</option>
              <option value="youtube">YouTube</option>
              <option value="x">X</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
            Generate Hashtags
          </button>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {groups.map((g) => (
            <div key={g.title} className="card-premium p-5">
              <h3 className="text-sm font-bold text-navy-900">{g.title}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.items.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-900"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
