import { useEffect, useState } from 'react';
import { Plus, Trash2, CalendarDays, Loader2, X, Copy } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { workspaceService } from '../services/workspaceService';

export default function ContentCalendarPage() {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    platform: 'instagram',
    title: '',
    caption: '',
    hashtags: '',
    scheduledAt: '',
    status: 'scheduled',
  });
  const [saving, setSaving] = useState(false);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await workspaceService.listCalendar();
      setPosts(res.data.posts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await workspaceService.createCalendarPost({
        ...form,
        scheduledAt: form.scheduledAt ? form.scheduledAt.replace('T', ' ') + ':00' : null,
      });
      setForm({ platform: 'instagram', title: '', caption: '', hashtags: '', scheduledAt: '', status: 'scheduled' });
      await loadPosts();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await workspaceService.deleteCalendarPost(id);
    await loadPosts();
  };

  return (
    <DashboardLayout
      title="Content Calendar"
      subtitle="Plan, schedule, and manage your monthly social media publishing pipeline."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="card-premium p-6 space-y-4 lg:col-span-4">
          <h3 className="text-base font-bold text-navy-900">Schedule New Post</h3>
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
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Post title"
            className="input-field"
          />
          <textarea
            rows={3}
            required
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            placeholder="Write caption..."
            className="input-field"
          />
          <input
            type="datetime-local"
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            className="input-field"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="input-field"
          >
            <option value="scheduled">Scheduled</option>
            <option value="draft">Draft</option>
          </select>
          <button type="submit" disabled={saving} className="btn-gold w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add to Calendar
          </button>
        </form>

        <div className="card-premium p-6 lg:col-span-8">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-navy-900" />
            <h3 className="text-base font-bold text-navy-900">Scheduled &amp; Draft Posts</h3>
          </div>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
            </div>
          ) : posts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No posts scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {posts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPost(p)}
                  className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-navy-900/40 hover:bg-white"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                        {p.platform}
                      </span>
                      <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {p.status}
                      </span>
                      {p.scheduled_at && (
                        <span className="text-xs text-slate-500">
                          {new Date(p.scheduled_at).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-navy-900">{p.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{p.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(p.id);
                    }}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                  {selectedPost.platform}
                </span>
                <span className="ml-2 rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                  {selectedPost.status}
                </span>
                <h3 className="mt-2 text-lg font-bold text-navy-900">{selectedPost.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="whitespace-pre-line text-sm text-slate-700">{selectedPost.caption}</p>
            {selectedPost.hashtags && (
              <p className="text-xs font-semibold text-navy-700">{selectedPost.hashtags}</p>
            )}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(`${selectedPost.title}\n\n${selectedPost.caption}\n\n${selectedPost.hashtags || ''}`)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 inline-flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDelete(selectedPost.id);
                  setSelectedPost(null);
                }}
                className="rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 inline-flex items-center gap-1.5"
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
