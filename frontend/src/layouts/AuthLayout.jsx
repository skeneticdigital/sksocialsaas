export default function AuthLayout({ title, subtitle, badge, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center justify-center gap-2.5 text-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-xl font-extrabold text-gold-400 shadow-sm">
              S
            </div>
            <div className="text-left">
              <span className="block text-xl font-extrabold tracking-tight text-navy-900">
                Skenetic Social AI
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                by Skenetic Digital
              </span>
            </div>
          </div>
          {badge && (
            <span className="mt-1 inline-flex items-center rounded-full bg-navy-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-400">
              {badge}
            </span>
          )}
        </div>

        <div className="card-premium p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {children}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Skenetic Digital. All rights reserved.
        </p>
      </div>
    </div>
  );
}
