import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatINR, getStoreBasePath, pickLocalized } from '../../lib/format';

export default function CartDrawer({ subadminSlug }) {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    shippingFee,
    total,
    remainingForFree,
    progressPct,
    itemCount,
  } = useCart();
  const { lang, t } = useLanguage();
  const basePath = getStoreBasePath(subadminSlug);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label={t('cartTitle')}>
      <div
        className="fixed inset-0 bg-slateink-900/40 backdrop-blur-[2px] animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between border-b border-ivory-300 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slateink-900">{t('cartTitle')}</h2>
              <p className="text-xs text-slateink-400">
                {itemCount} {itemCount === 1 ? t('itemCount') : t('itemsCount')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-xl p-2 text-slateink-500 hover:bg-ivory-200 hover:text-slateink-800"
            aria-label={t('close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-ivory-200 bg-forest-50/70 px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-forest-800">
              <Truck className="h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
              {remainingForFree > 0 ? (
                <span>{t('freeShippingRemaining', { amount: formatINR(remainingForFree) })}</span>
              ) : (
                <span className="font-semibold">{t('freeShippingUnlocked')}</span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-forest-100">
              <div
                className="h-full rounded-full bg-forest-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ivory-200 text-slateink-400">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slateink-800">
                {t('cartEmptyTitle')}
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slateink-500">{t('cartEmptyDesc')}</p>
              <Link
                to={`${basePath}/shop`}
                onClick={closeCart}
                className="btn-primary mt-6"
              >
                {t('emptyCartAction')}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ivory-200">
              {items.map((item) => {
                const name = pickLocalized(item, 'product_name', lang);
                const variantLabel = pickLocalized(item, 'variant_label', lang);
                return (
                  <li key={item.variant_id} className="flex gap-3.5 py-4 first:pt-0">
                    <img
                      src={item.image_url || '/images/product-haldi.svg'}
                      alt={name}
                      className="h-20 w-20 shrink-0 rounded-xl border border-ivory-200 bg-ivory-100 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-slateink-900">{name}</h3>
                          <p className="text-xs text-slateink-500">{variantLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variant_id)}
                          className="rounded-lg p-1 text-slateink-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={`${t('removeItem')} ${name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-2.5">
                        <div className="inline-flex items-center rounded-xl border border-ivory-300 bg-ivory-100">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                            className="p-1.5 text-slateink-600 hover:text-forest-700"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2rem] text-center text-xs font-bold text-slateink-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                            className="p-1.5 text-slateink-600 hover:text-forest-700"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="font-display text-sm font-bold text-forest-800">
                          {formatINR(item.unit_price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ivory-300 bg-ivory-50 px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slateink-600">
                <span>{t('subtotal')}</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slateink-600">
                <span>{t('shipping')}</span>
                <span className={shippingFee === 0 ? 'font-semibold text-forest-700' : ''}>
                  {shippingFee === 0 ? t('freeShipping') : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-ivory-200 pt-2 font-display text-base font-bold text-slateink-900">
                <span>{t('total')}</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
            <Link
              to={`${basePath}/checkout`}
              onClick={closeCart}
              className="btn-primary mt-4 w-full py-3"
            >
              <span>{t('proceedToCheckout')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
