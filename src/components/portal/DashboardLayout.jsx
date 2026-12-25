import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import LanguageToggle from '../common/LanguageToggle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export default function DashboardLayout({ navItems, roleLabelKey, storeUrl }) {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const renderNav = () => (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Dashboard navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'text-slateink-600 hover:bg-forest-50 hover:text-forest-800'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t(item.labelKey)}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ivory-300 bg-white lg:flex">
        <div className="border-b border-ivory-200 px-5 py-4">
          <BrandLogo compact />
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-semibold text-forest-700">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {t(roleLabelKey)}
          </span>
        </div>

        {renderNav()}

        <div className="border-t border-ivory-200 p-3 space-y-1.5">
          <Link
            to={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-forest-700 hover:bg-forest-50"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('viewStore')}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slateink-900/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-64 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-200 px-4 py-3.5">
              <BrandLogo compact />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slateink-500 hover:bg-ivory-200"
                aria-label={t('close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-ivory-200 p-3 space-y-1.5">
              <Link
                to={storeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-forest-700 hover:bg-forest-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t('viewStore')}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('logout')}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {!isSupabaseConfigured && (
          <div className="bg-forest-900 px-4 py-1 text-center text-[11px] font-medium text-forest-100">
            {t('demoModeBanner')}
          </div>
        )}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ivory-300 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-ivory-300 p-2 text-slateink-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-slateink-900">
                {profile?.full_name}
              </p>
              <p className="truncate text-[11px] text-slateink-400">{profile?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
