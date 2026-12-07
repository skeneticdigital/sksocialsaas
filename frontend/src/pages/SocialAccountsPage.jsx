import { Share2, ExternalLink, Info } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';

const PLATFORMS = [
  {
    name: 'Instagram Business',
    provider: 'Meta Graph API',
    desc: 'Publish feed posts, carousels, and schedule reels for connected Instagram Business accounts.',
  },
  {
    name: 'Facebook Pages',
    provider: 'Meta Graph API',
    desc: 'Schedule and publish promotional updates directly to your brand Facebook Pages.',
  },
  {
    name: 'LinkedIn Company Page',
    provider: 'LinkedIn Marketing API',
    desc: 'Share B2B thought leadership, announcements, and company updates.',
  },
  {
    name: 'YouTube Channel',
    provider: 'YouTube Data API v3',
    desc: 'Manage video descriptions, hashtags, and community post scheduling.',
  },
];

export default function SocialAccountsPage() {
  return (
    <DashboardLayout
      title="Social Media Accounts"
      subtitle="Connect your official social media channels via OAuth or use manual copy/download."
    >
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-navy-200 bg-navy-50 p-4 text-xs text-navy-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>OAuth Integration Setup State:</strong> Direct auto-publishing requires official
          Meta, LinkedIn, and Google OAuth App credentials in <code>backend/.env</code>. Until OAuth
          keys are configured, you can generate, copy, download posters, and schedule everything in
          the Content Calendar without interruption.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {PLATFORMS.map((p) => (
          <div key={p.name} className="card-premium flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <Share2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-navy-900">{p.name}</h3>
                    <p className="text-xs text-slate-500">{p.provider}</p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                  Setup Required
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">{p.desc}</p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-400">OAuth 2.0 Ready</span>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-500 cursor-not-allowed"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Connect Account
              </button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
