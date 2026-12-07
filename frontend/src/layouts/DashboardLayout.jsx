import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Image,
  Hash,
  MessageSquare,
  CalendarDays,
  Megaphone,
  Share2,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Crown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/businesses', label: 'Business Profiles', icon: Building2 },
  { to: '/dashboard/content-studio', label: 'AI Content Studio', icon: FileText, stage: 'Stage 3' },
  { to: '/dashboard/poster-studio', label: 'AI Poster Studio', icon: Image, stage: 'Stage 4' },
  { to: '/dashboard/hashtags', label: 'Hashtag Generator', icon: Hash, stage: 'Stage 5' },
  { to: '/dashboard/assistant', label: 'Marketing Assistant', icon: MessageSquare, stage: 'Stage 5' },
  { to: '/dashboard/calendar', label: 'Content Calendar', icon: CalendarDays, stage: 'Stage 6' },
  { to: '/dashboard/campaigns', label: 'Campaigns', icon: Megaphone, stage: 'Stage 6' },
  { to: '/dashboard/social', label: 'Social Accounts', icon: Share2, stage: 'Stage 7' },
  { to: '/dashboard/billing', label: 'Subscription', icon: CreditCard, stage: 'Stage 8' },
];

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, subscription, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gold-400 text-navy-950 font-semibold shadow-sm'
                  : 'text-navy-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && (
              <span className="flex flex-1 items-center justify-between truncate">
                <span className="truncate">{item.label}</span>
                {item.stage && (
                  <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-navy-200 group-hover:bg-white/15">
                    {item.stage}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-navy-900 text-white transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-base font-extrabold text-navy-950">
              S
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="block truncate text-sm font-extrabold leading-tight">
                  Skenetic Social AI
                </span>
                <span className="block truncate text-[10px] font-semibold uppercase tracking-widest text-gold-400">
                  Skenetic Digital
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-white/10 p-3">
          {!collapsed && subscription && (
            <div className="mb-3 rounded-xl border border-gold-400/25 bg-white/5 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gold-400">
                <Crown className="h-3.5 w-3.5" />
                {subscription.plan_name} Plan
              </div>
              <p className="mt-1 text-[11px] text-navy-200 capitalize">
                Status: {subscription.status}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-900 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400 text-base font-extrabold text-navy-950">
                  S
                </div>
                <div>
                  <span className="block text-sm font-extrabold">Skenetic Social AI</span>
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-gold-400">
                    Skenetic Digital
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <h1 className="truncate text-lg font-bold text-navy-900">{title}</h1>
              {subtitle && <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {actions}
            <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">
                {(user?.full_name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-navy-900 leading-tight">{user?.full_name}</p>
                <p className="text-[11px] text-slate-500 capitalize">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
