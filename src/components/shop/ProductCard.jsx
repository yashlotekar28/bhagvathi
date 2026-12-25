import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, getStoreBasePath, pickLocalized } from '../../lib/format';

export default function ProductCard({ product, subadminSlug }) {
  const { lang, t } = useLanguage();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const variants = product.variants || [];
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id || null);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const basePath = getStoreBasePath(subadminSlug);
  const productUrl = `${basePath}/product/${product.slug}`;
  const productName = pickLocalized(product, 'name', lang);
  const shortDesc = pickLocalized(product, 'short_desc', lang);
  const discountPct =
    activeVariant?.mrp && activeVariant.mrp > activeVariant.price
      ? Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)
      : 0;
  const inStock = activeVariant ? Number(activeVariant.stock_qty ?? 1) > 0 : false;

  const handleAdd = () => {
    if (!activeVariant || !inStock) return;
    addItem(product, activeVariant, 1);
    setJustAdded(true);
    showToast(`${productName} — ${t('addedToCart')}`);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="card-surface group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
      <Link to={productUrl} className="relative block aspect-square overflow-hidden bg-ivory-200">
        <img
          src={product.image_url || '/images/product-haldi.svg'}
          alt={productName}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {discountPct > 0 && (
          <span className="badge-pill absolute left-3 top-3 bg-saffron-500 text-white shadow-sm">
            {t('savePercent')} {discountPct}%
          </span>
        )}
        {!inStock && (
          <span className="badge-pill absolute right-3 top-3 bg-slateink-800/85 text-white">
            {t('outOfStock')}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={productUrl} className="block">
          <h3 className="font-display text-base font-bold leading-snug text-slateink-900 group-hover:text-forest-700">
            {productName}
          </h3>
          {shortDesc && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slateink-500">
              {shortDesc}
            </p>
          )}
        </Link>

        {variants.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {variants.map((v) => {
              const selected = activeVariant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    selected
                      ? 'bg-forest-700 text-white'
                      : 'bg-ivory-200 text-slateink-600 hover:bg-forest-50 hover:text-forest-700'
                  }`}
                >
                  {pickLocalized(v, 'label', lang)}
                </button>
              );
            })}
          </div>
        )}

        {variants.length === 1 && activeVariant && (
          <p className="mt-2.5 text-xs font-medium text-slateink-400">
            {pickLocalized(activeVariant, 'label', lang)}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-bold text-forest-800">
              {activeVariant ? formatINR(activeVariant.price) : '—'}
            </span>
            {activeVariant?.mrp > activeVariant?.price && (
              <span className="text-xs text-slateink-400 line-through">
                {formatINR(activeVariant.mrp)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 ${
              justAdded
                ? 'bg-forest-600 text-white'
                : inStock
                  ? 'bg-forest-50 text-forest-800 hover:bg-forest-700 hover:text-white'
                  : 'cursor-not-allowed bg-ivory-200 text-slateink-400'
            }`}
          >
            {justAdded ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{justAdded ? t('addedToCart') : t('addToCart')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
