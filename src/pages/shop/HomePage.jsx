import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  Egg,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Droplets,
  ShieldCheck,
} from 'lucide-react';
import ProductCard from '../../components/shop/ProductCard';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { getStoreBasePath, pickLocalized } from '../../lib/format';
import { buildWhatsAppUrl } from '../../lib/whatsapp';

export default function HomePage() {
  const { subadminSlug, contactWhatsapp } = useOutletContext();
  const { lang, t } = useLanguage();
  const { categories, products, loading } = useStore();
  const basePath = getStoreBasePath(subadminSlug);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 6);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  const waUrl = buildWhatsAppUrl(
    contactWhatsapp,
    lang === 'hi'
      ? `नमस्ते! मैं ${t('brandName')} से शुद्ध उत्पाद ऑर्डर करना चाहता/चाहती हूँ।`
      : `Namaste! I would like to order farm-fresh essentials from ${t('brandName')}.`
  );

  const trustItems = [
    { icon: Droplets, title: t('trust1Title'), desc: t('trust1Desc') },
    { icon: Egg, title: t('trust2Title'), desc: t('trust2Desc') },
    { icon: ShieldCheck, title: t('trust3Title'), desc: t('trust3Desc') },
    { icon: MessageCircle, title: t('trust4Title'), desc: t('trust4Desc') },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-ivory-300 bg-gradient-to-br from-forest-50 via-ivory-100 to-saffron-50/70">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="animate-fade-up lg:col-span-6">
            <span className="badge-pill bg-white text-forest-800 shadow-sm ring-1 ring-forest-200">
              <Leaf className="h-3.5 w-3.5 text-forest-600" aria-hidden="true" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-slateink-900 sm:text-5xl">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slateink-600">
              {t('heroSubtitle')}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={`${basePath}/shop`} className="btn-primary px-6 py-3">
                <span>{t('heroCtaPrimary')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-5 py-3"
              >
                <MessageCircle className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                <span>{t('heroCtaSecondary')}</span>
              </a>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-ivory-300 pt-6">
              <div>
                <p className="font-display text-sm font-bold text-forest-800">{t('heroStat1Value')}</p>
                <p className="text-xs text-slateink-500">{t('heroStat1Label')}</p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-forest-800">{t('heroStat2Value')}</p>
                <p className="text-xs text-slateink-500">{t('heroStat2Label')}</p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-forest-800">{t('heroStat3Value')}</p>
                <p className="text-xs text-slateink-500">{t('heroStat3Label')}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/60 p-2 shadow-elevated">
              <img
                src="/images/hero-farm.svg"
                alt={t('brandName')}
                className="h-auto w-full rounded-[1.5rem] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="container-page -mt-6 relative z-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-surface flex items-start gap-3.5 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-slateink-900">{item.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-slateink-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-page mt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-slateink-900">
              {t('shopByCategory')}
            </h2>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              to={`${basePath}/shop`}
              className="rounded-xl border border-forest-200 bg-forest-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-forest-600"
            >
              {t('allCategories')}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`${basePath}/shop?category=${cat.slug}`}
                className="rounded-xl border border-ivory-300 bg-white px-4 py-2 text-sm font-semibold text-slateink-700 shadow-sm transition hover:border-forest-300 hover:bg-forest-50 hover:text-forest-800"
              >
                {pickLocalized(cat, 'name', lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container-page mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slateink-900 sm:text-3xl">
              {t('featuredTitle')}
            </h2>
            <p className="mt-1 text-sm text-slateink-500">{t('featuredSubtitle')}</p>
          </div>
          <Link
            to={`${basePath}/shop`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-800"
          >
            <span>{t('viewAllProducts')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-surface h-80 animate-pulse bg-ivory-200" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} subadminSlug={subadminSlug} />
            ))}
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slateink-500">
          <Sparkles className="h-4 w-4 text-saffron-500" aria-hidden="true" />
          {t('moreComingSoon')}
        </p>
      </section>

      {/* Why Bhagvathi Section */}
      <section className="container-page mt-16">
        <div className="overflow-hidden rounded-3xl border border-forest-100 bg-white p-8 shadow-soft sm:p-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-slateink-900 sm:text-3xl">
              {t('whyTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slateink-600 sm:text-base">
              {t('whyDesc')}
            </p>
            <ul className="mt-5 space-y-2.5">
              {[t('whyPoint1'), t('whyPoint2'), t('whyPoint3')].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm font-medium text-slateink-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 flex flex-col gap-3 rounded-2xl bg-forest-50 p-6 lg:col-span-5 lg:mt-0">
            <h3 className="font-display text-lg font-bold text-forest-900">
              {t('heroCtaSecondary')}
            </h3>
            <p className="text-sm text-forest-800/80">{t('checkoutSubtitle')}</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              <Link to={`${basePath}/shop`} className="btn-primary">
                {t('heroCtaPrimary')}
              </Link>
              <a href={waUrl} target="_blank" rel="noreferrer" className="btn-whatsapp">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
