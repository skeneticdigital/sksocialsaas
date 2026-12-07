import { useEffect, useState } from 'react';
import { Copy, Check, Loader2, RefreshCw, CalendarPlus, AlertCircle, Trash2, X } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { businessService } from '../services/businessService';
import { workspaceService } from '../services/workspaceService';

const PLATFORMS = ['instagram', 'facebook', 'linkedin', 'youtube', 'x'];
const CONTENT_TYPES = [
  'Promotional Post',
  'Educational Post',
  'Festival Greeting',
  'Product Launch',
  'Offer & Discount',
  'Customer Testimonial',
  'Business Announcement',
  'Brand Awareness',
  'Engagement Post',
];

export default function ContentStudioPage() {
  const [businesses, setBusinesses] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({
    businessProfileId: '',
    platform: 'instagram',
    contentType: 'Promotional Post',
    topic: '',
    productDetails: '',
    targetAudience: '',
    language: 'English',
    tone: 'Professional',
    captionLength: 'medium',
  });
  const [result, setResult] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [calMessage, setCalMessage] = useState('');

  useEffect(() => {
    Promise.all([businessService.list(), workspaceService.listContents()])
      .then(([bRes, cRes]) => {
        const list = bRes.data.businesses || [];
        setBusinesses(list);
        if (list[0]) {
          setForm((f) => ({
            ...f,
            businessProfileId: String(list[0].id),
            language: list[0].preferred_language || 'English',
            tone: list[0].brand_tone || 'Professional',
          }));
        }
        setHistory(cRes.data.contents || []);
      })
      .catch(() => {});
  }, []);

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!form.topic.trim()) return;
    setLoading(true);
    setError('');
    setCalMessage('');
    try {
      const res = await workspaceService.generateContent({
        ...form,
        businessProfileId: form.businessProfileId ? Number(form.businessProfileId) : undefined,
      });
      setResult(res.data);
      const hRes = await workspaceService.listContents();
      setHistory(hRes.data.contents || []);
    } catch (err) {
      setError(err.message || 'Could not generate content.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `${result.headline}\n\n${result.mainCaption}\n\n${result.callToAction}\n\n${(result.hashtags || []).join(' ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDeleteHistory = async (id, e) => {
    e?.stopPropagation();
    try {
      await workspaceService.deleteContent(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (selectedPost?.id === id) setSelectedPost(null);
    } catch (err) {
      setError(err.message || 'Could not delete post.');
    }
  };

  const handleAddToCalendar = async () => {
    if (!result) return;
    try {
      await workspaceService.createCalendarPost({
        businessProfileId: form.businessProfileId ? Number(form.businessProfileId) : undefined,
        platform: form.platform,
        title: result.headline,
        caption: `${result.mainCaption}\n\n${result.callToAction}`,
        hashtags: (result.hashtags || []).join(' '),
        status: 'draft',
      });
      setCalMessage('Saved to Content Calendar as Draft!');
    } catch (err) {
      setError(err.message || 'Could not save to calendar.');
    }
  };

  return (
    <DashboardLayout
      title="AI Content Studio"
      subtitle="Generate platform-ready captions, headlines, CTAs, and hashtags tailored to your brand."
    >
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <form onSubmit={handleGenerate} className="card-premium p-6 space-y-4 lg:col-span-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Business Profile</label>
            <select
              value={form.businessProfileId}
              onChange={(e) => setForm({ ...form, businessProfileId: e.target.value })}
              className="input-field"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.business_name} ({b.business_category})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Platform</label>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="input-field capitalize"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Content Type</label>
              <select
                value={form.contentType}
                onChange={(e) => setForm({ ...form, contentType: e.target.value })}
                className="input-field"
              >
                {CONTENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Post Topic *</label>
            <input
              type="text"
              required
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g. Weekend 20% Off Iced Coffee Offer"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Product / Service Details
            </label>
            <textarea
              rows={2}
              value={form.productDetails}
              onChange={(e) => setForm({ ...form, productDetails: e.target.value })}
              placeholder="Key benefits, pricing, or offer validity..."
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">Language</label>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="input-field px-2.5"
              >
                {['English', 'Tamil', 'Hindi', 'Tanglish', 'Hinglish'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">Tone</label>
              <select
                value={form.tone}
                onChange={(e) => setForm({ ...form, tone: e.target.value })}
                className="input-field px-2.5"
              >
                {['Professional', 'Friendly', 'Bold', 'Luxury', 'Witty'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">Length</label>
              <select
                value={form.captionLength}
                onChange={(e) => setForm({ ...form, captionLength: e.target.value })}
                className="input-field px-2.5"
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="long">Long</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Content...
              </>
            ) : (
              'Generate Content'
            )}
          </button>
        </form>

        {/* Output & History */}
        <div className="space-y-6 lg:col-span-7">
          {result ? (
            <div className="card-premium p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-navy-900">Generated Output</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={handleGenerate} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1">
                    <RefreshCw className="h-3.5 w-3.5" /> Regenerate
                  </button>
                  <button type="button" onClick={handleCopy} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1">
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button type="button" onClick={handleAddToCalendar} className="btn-primary py-1.5 px-3 text-xs">
                    <CalendarPlus className="h-3.5 w-3.5" /> Add to Calendar
                  </button>
                </div>
              </div>

              {calMessage && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  {calMessage}
                </p>
              )}

              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Headline</p>
                <p className="mt-1 text-base font-bold text-navy-900">{result.headline}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Main Caption</p>
                <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{result.mainCaption}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Call to Action</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">{result.callToAction}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Hashtags</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(result.hashtags || []).map((h) => (
                    <span key={h} className="rounded-lg bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-900">
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card-premium p-8 text-center text-sm text-slate-500">
              Enter a topic on the left and click <strong>Generate Content</strong> to create a
              platform-tailored post.
            </div>
          )}

          {/* Saved History */}
          <div className="card-premium p-6">
            <h3 className="text-base font-bold text-navy-900">Recent Generated Posts</h3>
            <p className="text-xs text-slate-500">Click any post to view full details, copy, or delete.</p>
            <div className="mt-4 space-y-3">
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">No generated posts yet.</p>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedPost(item)}
                    className="cursor-pointer rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-navy-900/40 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900">{item.headline || item.topic}</p>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                          {item.platform}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteHistory(item.id, e)}
                          aria-label="Delete post"
                          className="rounded-lg border border-red-200 p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.main_caption}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                  {selectedPost.platform}
                </span>
                <h3 className="mt-2 text-lg font-bold text-navy-900">
                  {selectedPost.headline || selectedPost.topic}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Caption</p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                {selectedPost.main_caption}
              </p>
            </div>
            {selectedPost.call_to_action && (
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Call to Action</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {selectedPost.call_to_action}
                </p>
              </div>
            )}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(
                    `${selectedPost.headline || ''}\n\n${selectedPost.main_caption}\n\n${selectedPost.call_to_action || ''}`
                  );
                }}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Text
              </button>
              <button
                type="button"
                onClick={() => handleDeleteHistory(selectedPost.id)}
                className="rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
