import { useEffect, useState } from 'react';
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Loader2,
  X,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { businessService } from '../services/businessService';

const EMPTY_FORM = {
  businessName: '',
  businessCategory: 'Digital Marketing',
  businessDescription: '',
  website: '',
  businessEmail: '',
  contactNumber: '',
  location: '',
  targetAudience: '',
  productsServices: '',
  brandLogoUrl: '',
  primaryColor: '#092143',
  secondaryColor: '#FFD700',
  preferredLanguage: 'English',
  brandTone: 'Professional',
  isDefault: false,
};

const CATEGORIES = [
  'Digital Marketing',
  'Restaurant & Cafe',
  'Retail & E-Commerce',
  'Real Estate',
  'Education & Coaching',
  'Healthcare & Wellness',
  'SaaS & Technology',
  'Fashion & Beauty',
  'Travel & Hospitality',
  'Other',
];

const TONES = ['Professional', 'Friendly', 'Bold & Energetic', 'Luxury', 'Witty', 'Educational'];
const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Tanglish', 'Hinglish', 'Spanish', 'French'];

export default function BusinessProfilesPage() {
  const [businesses, setBusinesses] = useState([]);
  const [limit, setLimit] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadBusinesses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await businessService.list();
      setBusinesses(res.data.businesses || []);
      setLimit(res.data.limit || 1);
    } catch (err) {
      setError(err.message || 'Could not load business profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingId(b.id);
    setForm({
      businessName: b.business_name || '',
      businessCategory: b.business_category || 'Digital Marketing',
      businessDescription: b.business_description || '',
      website: b.website || '',
      businessEmail: b.business_email || '',
      contactNumber: b.contact_number || '',
      location: b.location || '',
      targetAudience: b.target_audience || '',
      productsServices: b.products_services || '',
      brandLogoUrl: b.brand_logo_url || '',
      primaryColor: b.primary_color || '#092143',
      secondaryColor: b.secondary_color || '#FFD700',
      preferredLanguage: b.preferred_language || 'English',
      brandTone: b.brand_tone || 'Professional',
      isDefault: Boolean(b.is_default),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await businessService.update(editingId, form);
      } else {
        await businessService.create(form);
      }
      setModalOpen(false);
      await loadBusinesses();
    } catch (err) {
      setError(err.message || 'Failed to save business profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await businessService.setDefault(id);
      await loadBusinesses();
    } catch (err) {
      setError(err.message || 'Could not update active brand.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await businessService.remove(id);
      await loadBusinesses();
    } catch (err) {
      setError(err.message || 'Could not delete business profile.');
    }
  };

  return (
    <DashboardLayout
      title="Business Profiles"
      subtitle={`Manage your brand identities (${businesses.length} / ${limit} used on your plan)`}
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          disabled={businesses.length >= limit}
          className="btn-gold text-xs py-2 px-3.5"
        >
          <Plus className="h-4 w-4" />
          New Business Profile
        </button>
      }
    >
      {error && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
        </div>
      ) : businesses.length === 0 ? (
        <div className="card-premium flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-900">
            <Building2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-navy-900">No Business Profiles Yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Add your brand details, target audience, tone, and colors. Our AI studios use this
            profile automatically when generating captions, hashtags, and posters.
          </p>
          <button type="button" onClick={openCreateModal} className="btn-primary mt-6">
            <Plus className="h-4 w-4" />
            Create Your First Business Profile
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {businesses.map((b) => (
            <div key={b.id} className="card-premium flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {b.brand_logo_url ? (
                      <img
                        src={b.brand_logo_url}
                        alt={b.business_name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white"
                        style={{ backgroundColor: b.primary_color || '#092143' }}
                      >
                        {b.business_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="truncate">
                      <h3 className="truncate text-base font-bold text-navy-900">
                        {b.business_name}
                      </h3>
                      <p className="truncate text-xs font-medium text-slate-500">
                        {b.business_category}
                      </p>
                    </div>
                  </div>
                  {Boolean(b.is_default) && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-[11px] font-bold text-navy-900">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      Active
                    </span>
                  )}
                </div>

                {b.business_description && (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {b.business_description}
                  </p>
                )}

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {b.location && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {b.location}
                    </p>
                  )}
                  {b.website && (
                    <p className="flex items-center gap-2 truncate">
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      {b.website}
                    </p>
                  )}
                  {b.business_email && (
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {b.business_email}
                    </p>
                  )}
                  {b.contact_number && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {b.contact_number}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: b.primary_color }}
                    />
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: b.secondary_color }}
                    />
                    Brand Colors
                  </span>
                  <span className="rounded-lg bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-900">
                    {b.brand_tone}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    {b.preferred_language}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                {!b.is_default ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(b.id)}
                    className="text-xs font-semibold text-navy-900 hover:underline"
                  >
                    Set as Active
                  </button>
                ) : (
                  <span className="text-xs font-medium text-emerald-700">Default Brand</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(b)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id, b.business_name)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  {editingId ? 'Edit Business Profile' : 'Create Business Profile'}
                </h2>
                <p className="text-xs text-slate-500">
                  Used as AI context for captions, hashtags, posters, and marketing plans.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Skenetic Coffee Roasters"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Category *
                  </label>
                  <select
                    value={form.businessCategory}
                    onChange={(e) => setForm({ ...form, businessCategory: e.target.value })}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Business Description
                </label>
                <textarea
                  rows={2}
                  value={form.businessDescription}
                  onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
                  placeholder="What makes your business unique?"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Website</label>
                  <input
                    type="text"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://yourbrand.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Email
                  </label>
                  <input
                    type="email"
                    value={form.businessEmail}
                    onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
                    placeholder="hello@yourbrand.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={form.contactNumber}
                    onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Chennai, India"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Target Audience
                  </label>
                  <input
                    type="text"
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                    placeholder="Young professionals, students, families"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Products &amp; Services
                  </label>
                  <input
                    type="text"
                    value={form.productsServices}
                    onChange={(e) => setForm({ ...form, productsServices: e.target.value })}
                    placeholder="Specialty coffee, pastries, catering"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Brand Logo URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.brandLogoUrl}
                  onChange={(e) => setForm({ ...form, brandLogoUrl: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Primary Color
                  </label>
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                    className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Accent Color
                  </label>
                  <input
                    type="color"
                    value={form.secondaryColor}
                    onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                    className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Language
                  </label>
                  <select
                    value={form.preferredLanguage}
                    onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                    className="input-field"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Brand Tone
                  </label>
                  <select
                    value={form.brandTone}
                    onChange={(e) => setForm({ ...form, brandTone: e.target.value })}
                    className="input-field"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    'Update Profile'
                  ) : (
                    'Create Profile'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
