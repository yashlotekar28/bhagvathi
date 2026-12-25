import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { ShoppingBag, Menu, X, Store, UserCheck, AlertTriangle, LogIn, MessageCircle } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import LanguageToggle from '../common/LanguageToggle';
import CartDrawer from './CartDrawer';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { fetchSubadminBySlug } from '../../lib/dataService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { getStoreBasePath, pickLocalized } from '../../lib/format';
import { buildWhatsAppUrl } from '../../lib/whatsapp';

export default function StorefrontLayout() {
  const { subadminSlug } = useParams();
  const { lang, t } = useLanguage();
  const { setScope, itemCount, openCart } = useCart();
  const { settings } = useStore();
  const { profile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [subadmin, setSubadmin] = useState(null);
  const [subadminLoading, setSubadminLoading] = useState(Boolean(subadminSlug));
  const [invalidSlug, setInvalidSlug] = useState(false);

  useEffect(() => {
    setScope(subadminSlug || 'direct');
    if (!subadminSlug) {
      setSubadmin(null);
      setInvalidSlug(false);
      setSubadminLoading(false);
      return;
    }

    let cancelled = false;
    setSubadminLoading(true);
    fetchSubadminBySlug(subadminSlug)
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          setSubadmin(null);
          setInvalidSlug(true);
        } else {
          setSubadmin(found);
          setInvalidSlug(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSubadmin(null);
          setInvalidSlug(true);
        }
      })
      .finally(() => {
        if (!cancelled) setSubadminLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [subadminSlug, setScope]);

  const basePath = getStoreBasePath(subadminSlug);
  const contactWhatsapp = subadmin?.whatsapp_phone || settings?.main_whatsapp || '919876543210';
  const contactUrl = buildWhatsAppUrl(
    contactWhatsapp,
    lang === 'hi'
      ? `नमस्ते! मुझे ${t('brandName')} के उत्पादों के बारे में जानकारी चाहिए।`
      : `Namaste! I would like to know more about ${t('brandName')} products.`
  );

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      isActive ? 'bg-forest-50 text-forest-800' : 'text-slateink-600 hover:bg-ivory-200 hover:text-slateink-900'
    }`;

  if (subadminSlug && subadminLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-forest-200 border-t-forest-700" />
      </div>
    );
  }

  if (subadminSlug && invalidSlug) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-100 px-4 text-center">
        <div className="card-surface max-w-md p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-100 text-saffron-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-slateink-900">
            {lang === 'hi' ? 'पार्टनर लिंक उपलब्ध नहीं है' : 'Partner Link Not Available'}
          </h1>
          <p className="mt-2 text-sm text-slateink-500">
            {lang === 'hi'
              ? 'यह स्टोर लिंक गलत या निष्क्रिय है। आप हमारे मुख्य स्टोर से ऑर्डर कर सकते हैं।'
              : 'This partner link is inactive or invalid. You can continue ordering directly from our main Bhagvathi store.'}
          </p>
          <Link to="/" className="btn-primary mt-6 w-full">
            <Store className="h-4 w-4" />
            <span>{t('directStore')}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory-100">
      {!isSupabaseConfigured && (
        <div className="bg-forest-900 px-4 py-1.5 text-center text-[11px] font-medium text-forest-100">
          {t('demoModeBanner')}
        </div>
      )}

      {subadmin && (
        <div className="bg-saffron-100/90 px-4 py-2 text-center text-xs font-semibold text-saffron-700 border-b border-saffron-200">
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('orderingVia')}: <strong className="text-slateink-900">{subadmin.full_name}</strong>
            {subadmin.city ? ` • ${subadmin.city}` : ''}
          </span>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-ivory-300/80 bg-ivory-100/92 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link to={basePath || '/'} className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            <NavLink to={basePath || '/'} end className={navLinkClass}>
              {t('navHome')}
            </NavLink>
            <NavLink to={`${basePath}/shop`} className={navLinkClass}>
              {t('navShop')}
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            {!subadmin && (
              <Link
                to={profile ? (profile.role === 'main_admin' ? '/admin' : '/subadmin') : '/login'}
                className="hidden items-center gap-1.5 rounded-xl border border-ivory-400 bg-white px-3 py-1.5 text-xs font-semibold text-slateink-700 transition hover:border-forest-300 hover:bg-forest-50 sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{profile ? t('navDashboard') : t('navPortal')}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex items-center gap-2 rounded-xl bg-forest-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
              aria-label={t('navCart')}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('navCart')}</span>
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-saffron-400 px-1.5 text-[11px] font-bold text-slateink-900">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-xl border border-ivory-400 bg-white p-2 text-slateink-700 md:hidden"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-ivory-300 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <Link
                to={basePath || '/'}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slateink-700 hover:bg-ivory-200"
              >
                {t('navHome')}
              </Link>
              <Link
                to={`${basePath}/shop`}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slateink-700 hover:bg-ivory-200"
              >
                {t('navShop')}
              </Link>
              {!subadmin && (
                <Link
                  to={profile ? (profile.role === 'main_admin' ? '/admin' : '/subadmin') : '/login'}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50"
                >
                  {profile ? t('navDashboard') : t('navPortal')}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet context={{ subadmin, subadminSlug, contactWhatsapp }} />
      </main>

      <footer className="mt-16 border-t border-ivory-300 bg-forest-900 text-forest-100">
        <div className="container-page grid gap-8 py-12 md:grid-cols-3">
          <div>
            <BrandLogo light />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-forest-200/90">
              {t('footerDesc')}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t('footerLinks')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-forest-200">
              <li>
                <Link to={basePath || '/'} className="hover:text-white">
                  {t('navHome')}
                </Link>
              </li>
              <li>
                <Link to={`${basePath}/shop`} className="hover:text-white">
                  {t('navShop')}
                </Link>
              </li>
              {!subadmin && (
                <li>
                  <Link to="/login" className="hover:text-white">
                    {t('navPortal')}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t('footerContact')}
            </h3>
            <p className="mt-3 text-sm text-forest-200">
              {subadmin
                ? `${subadmin.full_name}${subadmin.city ? ` • ${subadmin.city}` : ''}`
                : pickLocalized(settings, 'contact_city', lang)}
            </p>
            <a
              href={contactUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp mt-4 px-4 py-2 text-xs"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t('heroCtaSecondary')}</span>
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-forest-200/75">
          © {new Date().getFullYear()} {t('brandName')}. {t('footerRights')}
        </div>
      </footer>

      <CartDrawer subadminSlug={subadminSlug} />
    </div>
  );
}
