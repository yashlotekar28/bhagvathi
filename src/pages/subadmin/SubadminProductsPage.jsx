import { Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, getShareableUrl, pickLocalized } from '../../lib/format';
import { buildWhatsAppUrl } from '../../lib/whatsapp';

export default function SubadminProductsPage() {
  const { profile } = useAuth();
  const { products } = useStore();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const copyProductUrl = async (slug) => {
    const url = getShareableUrl(profile?.slug, `/product/${slug}`);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    showToast(t('linkCopied'));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slateink-900">
          {t('catalogShareTitle')}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slateink-500">
          {t('catalogShareSubtitle')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const name = pickLocalized(p, 'name', lang);
          const productUrl = getShareableUrl(profile?.slug, `/product/${p.slug}`);
          const waShareUrl = buildWhatsAppUrl(
            '',
            lang === 'hi'
              ? `${name} — शुद्ध *भगवथी* उत्पाद मेरे लिंक से ऑर्डर करें:\n${productUrl}`
              : `Order pure *Bhagvathi* ${name} directly through my link:\n${productUrl}`
          );

          return (
            <div key={p.id} className="card-surface flex flex-col overflow-hidden">
              <img
                src={p.image_url || '/images/product-haldi.svg'}
                alt={name}
                className="aspect-[4/3] w-full bg-ivory-200 object-cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-base font-bold text-slateink-900">{name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(p.variants || []).map((v) => (
                    <span
                      key={v.id}
                      className="rounded-lg bg-ivory-200 px-2 py-0.5 text-[11px] font-semibold text-slateink-700"
                    >
                      {pickLocalized(v, 'label', lang)} • {formatINR(v.price)}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => copyProductUrl(p.slug)}
                    className="btn-primary flex-1 px-3 py-2 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t('copyProductLink')}</span>
                  </button>
                  <a
                    href={waShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-whatsapp px-3 py-2 text-xs"
                    aria-label={t('shareWhatsapp')}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`/s/${profile?.slug}/product/${p.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-2 text-xs"
                    aria-label={t('openLink')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
