import { LogOut, ShieldCheck, Crown, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardHome() {
  const { user, subscription, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-navy-950 font-extrabold text-lg">
              S
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight">Skenetic Social AI</h1>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
                by Skenetic Digital
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.full_name}</p>
              <p className="text-xs text-navy-200 capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="card-premium p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900">
                <ShieldCheck className="h-3.5 w-3.5 text-navy-700" />
                Stage 1 Authenticated Workspace
              </span>
              <h2 className="mt-3 text-2xl font-bold text-navy-900">
                Welcome, {user?.full_name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your account and database session are active. Business Profile Management and the
                full analytics dashboard arrive in Stage 2.
              </p>
            </div>

            {subscription && (
              <div className="rounded-xl border border-gold-300 bg-gold-50 px-4 py-3 text-right">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy-900">
                  <Crown className="h-4 w-4 text-gold-600" />
                  {subscription.plan_name} ({subscription.status})
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {subscription.ai_content_limit} AI posts &middot; {subscription.ai_poster_limit}{' '}
                  posters &middot; {subscription.business_profile_limit} brand(s)
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</p>
              <p className="mt-1 text-sm font-semibold text-navy-900">{user?.email}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Verification Status
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                {user?.is_email_verified ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Verified
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 text-amber-500" />
                    Pending Verification
                  </>
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</p>
              <p className="mt-1 text-sm font-semibold capitalize text-navy-900">
                {user?.role?.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
