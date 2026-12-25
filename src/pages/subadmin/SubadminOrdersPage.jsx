import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { fetchScopedOrders, updateOrderStatus } from '../../lib/dataService';
import { formatDateTime, formatINR, pickLocalized } from '../../lib/format';
import { buildSellerReplyUrl } from '../../lib/whatsapp';

export default function SubadminOrdersPage() {
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    const list = await fetchScopedOrders(profile);
    setOrders(list);
  };

  useEffect(() => {
    load();
  }, [profile?.id]);

  const filtered = orders.filter((o) =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus, profile);
      await load();
      showToast(t(`status_${nextStatus}`));
    } catch (err) {
      showToast(err.message || 'Could not update order', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slateink-900">
            {t('myOrdersTitle')}
          </h1>
          <p className="text-sm text-slateink-500">{t('myOrdersSubtitle')}</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-40"
        >
          <option value="all">{t('all')}</option>
          <option value="new">{t('status_new')}</option>
          <option value="confirmed">{t('status_confirmed')}</option>
          <option value="completed">{t('status_completed')}</option>
          <option value="cancelled">{t('status_cancelled')}</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        <div tabIndex={0} role="region" aria-label={t('myOrdersTitle')} className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('orderNumberLabel')}</th>
                <th className="px-5 py-3">{t('customers')}</th>
                <th className="px-5 py-3">{t('products')}</th>
                <th className="px-5 py-3 text-right">{t('total')}</th>
                <th className="px-5 py-3">{t('status')}</th>
                <th className="px-5 py-3 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {filtered.map((o) => (
                <tr key={o.id} className="align-top hover:bg-ivory-50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slateink-900">{o.order_number}</p>
                    <p className="text-[11px] text-slateink-400">{formatDateTime(o.created_at, lang)}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slateink-800">{o.customer_name}</p>
                    <p className="text-xs text-slateink-500">{o.customer_phone}</p>
                    <p className="mt-0.5 text-[11px] text-slateink-400">
                      {o.address_line}, {o.city} - {o.pin_code}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slateink-600">
                    {(o.order_items || []).map((item, idx) => (
                      <div key={idx}>
                        {pickLocalized(item, 'product_name', lang)} ({pickLocalized(item, 'variant_label', lang)}) ×{' '}
                        {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="px-5 py-3.5 text-right font-display font-bold text-forest-800">
                    {formatINR(o.total_amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={o.status} />
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="mt-1.5 block rounded-lg border border-ivory-300 bg-white px-2 py-1 text-xs font-medium"
                    >
                      <option value="new">{t('status_new')}</option>
                      <option value="confirmed">{t('status_confirmed')}</option>
                      <option value="completed">{t('status_completed')}</option>
                      <option value="cancelled">{t('status_cancelled')}</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <a
                      href={buildSellerReplyUrl(o, lang)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-whatsapp px-3 py-1.5 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{t('replyWhatsapp')}</span>
                    </a>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slateink-400">
                    {t('noOrdersYet')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
