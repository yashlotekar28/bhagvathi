import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchScopedCustomers, fetchScopedOrders } from '../../lib/dataService';
import { formatINR, formatShortDate } from '../../lib/format';

export default function SubadminCustomersPage() {
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([fetchScopedCustomers(profile), fetchScopedOrders(profile)]).then(([c, o]) => {
      setCustomers(c);
      setOrders(o);
    });
  }, [profile?.id]);

  const enriched = useMemo(() => {
    return customers.map((c) => {
      const cOrders = orders.filter((o) => o.customer_id === c.id && o.status !== 'cancelled');
      const totalSpent = cOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
      return { ...c, orderCount: cOrders.length, totalSpent };
    });
  }, [customers, orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slateink-900">
          {t('myCustomersTitle')}
        </h1>
        <p className="text-sm text-slateink-500">{t('myCustomersSubtitle')}</p>
      </div>

      <div className="card-surface overflow-hidden">
        <div tabIndex={0} role="region" aria-label={t('myCustomersTitle')} className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('fullName')}</th>
                <th className="px-5 py-3">{t('mobileNumber')}</th>
                <th className="px-5 py-3">{t('city')}</th>
                <th className="px-5 py-3 text-right">{t('ordersCountLabel')}</th>
                <th className="px-5 py-3 text-right">{t('totalSpentLabel')}</th>
                <th className="px-5 py-3 text-right">{t('lastOrderLabel')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {enriched.map((c) => (
                <tr key={c.id} className="hover:bg-ivory-50">
                  <td className="px-5 py-3.5 font-semibold text-slateink-900">{c.full_name}</td>
                  <td className="px-5 py-3.5 text-slateink-600">{c.phone}</td>
                  <td className="px-5 py-3.5 text-slateink-500">{c.city || '—'}</td>
                  <td className="px-5 py-3.5 text-right font-semibold">{c.orderCount}</td>
                  <td className="px-5 py-3.5 text-right font-display font-bold text-forest-800">
                    {formatINR(c.totalSpent)}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-slateink-400">
                    {formatShortDate(c.created_at, lang)}
                  </td>
                </tr>
              ))}
              {enriched.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slateink-400">
                    {t('noCustomersYet')}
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
