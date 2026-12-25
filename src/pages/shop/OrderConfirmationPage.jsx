import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, getStoreBasePath } from '../../lib/format';
import { buildOrderMessage, buildWhatsAppUrl } from '../../lib/whatsapp';

export default function OrderConfirmationPage() {
  const { subadminSlug, contactWhatsapp } = useOutletContext();
  const { state } = useLocation();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const basePath = getStoreBasePath(subadminSlug);
  const order = state?.order;

  if (!order) {
    return (
      <div className="container-page py-16 text-center">
        <div className="card-surface mx-auto max-w-md p-10">
          <ShoppingBag className="mx-auto h-10 w-10 text-slateink-300" />
          <p className="mt-3 text-sm text-slateink-600">{t('cartEmptyDesc')}</p>
          <Link to={`${basePath}/shop`} className="btn-primary mt-5">
            {t('emptyCartAction')}
          </Link>
        </div>
      </div>
    );
  }

  const targetPhone = order.target_whatsapp || contactWhatsapp;
  const messageText = buildOrderMessage(order, lang, t('brandName'));
  const whatsappUrl = buildWhatsAppUrl(targetPhone, messageText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      showToast(t('messageCopied'));
    } catch {
      showToast(t('messageCopied'));
    }
  };

  return (
    <div className="container-page py-12">
      <div className="card-surface mx-auto max-w-2xl p-6 sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <span className="badge-pill mt-4 bg-forest-50 text-forest-700">
            {t('orderSuccessBadge')}
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-slateink-900 sm:text-3xl">
            {t('orderSuccessTitle')}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slateink-500">
            {t('orderSuccessSubtitle')}
          </p>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl bg-ivory-100 p-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slateink-400">{t('orderNumberLabel')}</p>
            <p className="mt-0.5 font-display font-bold text-slateink-900">{order.order_number}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slateink-400">{t('recipientLabel')}</p>
            <p className="mt-0.5 font-bold text-slateink-900">
              {order.subadmin_name || t('brandName')}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slateink-400">{t('total')}</p>
            <p className="mt-0.5 font-display font-bold text-forest-800">
              {formatINR(order.total_amount)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp flex-1 py-3.5 text-sm"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>{t('sendOrderWhatsapp')}</span>
          </a>
          <button type="button" onClick={handleCopy} className="btn-secondary py-3.5">
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>{t('copyOrderMessage')}</span>
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-ivory-300 bg-ivory-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slateink-400">
            {t('messagePreviewTitle')}
          </p>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slateink-700">
            {messageText}
          </pre>
        </div>

        <div className="mt-6 text-center">
          <Link to={`${basePath}/shop`} className="text-sm font-semibold text-forest-700 hover:underline">
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </div>
  );
}
