import { LogOut, ShieldCheck, Users, CreditCard, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardHome() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-lg font-extrabold text-navy-950">
              S
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight">Skenetic Social AI</h1>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
                Super Admin Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.full_name}</p>
              <p className="text-xs text-gold-300">Super Admin</p>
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Access Verified
          </span>
          <h2 className="mt-3 text-2xl font-bold text-navy-900">
            Welcome, {user?.full_name}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            This dedicated Super Admin panel is isolated from customer routes. Full user,
            subscription, revenue, and AI usage controls will be built in Stage 9.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <Users className="h-5 w-5 text-navy-900" />
              <p className="mt-2 text-sm font-semibold text-navy-900">User &amp; Agency Management</p>
              <p className="text-xs text-slate-500">Coming in Stage 9</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <CreditCard className="h-5 w-5 text-navy-900" />
              <p className="mt-2 text-sm font-semibold text-navy-900">Plans, Coupons &amp; Revenue</p>
              <p className="text-xs text-slate-500">Coming in Stage 8 &amp; 9</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <Settings className="h-5 w-5 text-navy-900" />
              <p className="mt-2 text-sm font-semibold text-navy-900">AI Credits &amp; System Config</p>
              <p className="text-xs text-slate-500">Coming in Stage 9</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
