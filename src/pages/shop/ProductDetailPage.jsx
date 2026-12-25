import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Minus, Plus, ShoppingBag, CheckCircle2 } from 'lucide-react';
import ProductCard from '../../components/shop/ProductCard';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, getStoreBasePath, pickLocalized } from '../../lib/format';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { subadminSlug } = useOutletContext();
  const { lang, t } = useLanguage();
  const { products, loading } = useStore();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const basePath = getStoreBasePath(subadminSlug);
  const product = products.find((p) => p.slug === slug);
  const variants = product?.variants || [];

  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id || null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedVariantId(variants[0]?.id || null);
    setQty(1);
  }, [slug, product?.id]);

  if (loading) {
    return (
      <div className="container-page py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-ivory-200" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slateink-900">{t('noProductsFound')}</h1>
        <Link to={`${basePath}/shop`} className="btn-primary mt-5">
          {t('backToShop')}
        </Link>
      </div>
    );
  }

  const activeVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const inStock = activeVariant ? Number(activeVariant.stock_qty ?? 1) > 0 : false;
  const productName = pickLocalized(product, 'name', lang);
  const originText = pickLocalized(product, 'origin', lang);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAddToCart = () => {
    if (!activeVariant || !inStock) return;
    addItem(product, activeVariant, qty);
    showToast(`${productName} — ${t('addedToCart')}`);
  };

  return (
    <div className="container-page py-8">
      <Link
        to={`${basePath}/shop`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{t('backToShop')}</span>
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="card-surface overflow-hidden bg-white">
            <img
              src={product.image_url || '/images/product-haldi.svg'}
              alt={productName}
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6">
          {originText && (
            <span className="badge-pill w-fit bg-forest-50 text-forest-700 ring-1 ring-forest-200">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {originText}
            </span>
          )}

          <h1 className="mt-3 font-display text-3xl font-extrabold text-slateink-900 sm:text-4xl">
            {productName}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-slateink-600">
            {pickLocalized(product, 'description', lang) || pickLocalized(product, 'short_desc', lang)}
          </p>

          {activeVariant && (
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-forest-800">
                {formatINR(activeVariant.price)}
              </span>
              {activeVariant.mrp > activeVariant.price && (
                <>
                  <span className="text-base text-slateink-400 line-through">
                    {formatINR(activeVariant.mrp)}
                  </span>
                  <span className="badge-pill bg-saffron-100 text-saffron-700">
                    {t('savePercent')}{' '}
                    {Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)}%
                  </span>
                </>
              )}
            </div>
          )}

          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slateink-500">
              {t('selectPackSize')}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {variants.map((v) => {
                const selected = activeVariant?.id === v.id;
                const stockOk = Number(v.stock_qty ?? 1) > 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-forest-700 bg-forest-50 ring-1 ring-forest-700'
                        : 'border-ivory-300 bg-white hover:border-forest-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slateink-900">
                      {pickLocalized(v, 'label', lang)}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-forest-700">
                      {formatINR(v.price)}
                    </p>
                    <p className={`mt-1 text-[10px] font-semibold ${stockOk ? 'text-forest-600' : 'text-red-500'}`}>
                      {stockOk ? t('inStock') : t('outOfStock')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-ivory-400 bg-white p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="rounded-lg p-2 text-slateink-600 hover:bg-ivory-200"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2.5rem] text-center text-sm font-bold text-slateink-900">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="rounded-lg p-2 text-slateink-600 hover:bg-ivory-200"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="btn-primary flex-1 py-3.5 text-sm sm:flex-none sm:px-8"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{inStock ? t('addToCart') : t('outOfStock')}</span>
            </button>
          </div>

          <div className="mt-7 space-y-2 rounded-2xl border border-ivory-300 bg-white p-4 text-sm text-slateink-600">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-forest-600" aria-hidden="true" />
              {t('trust3Title')} — {t('trust3Desc')}
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-forest-600" aria-hidden="true" />
              {t('trust4Title')} — {t('trust4Desc')}
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-slateink-900">
            {t('relatedProducts')}
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} subadminSlug={subadminSlug} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
