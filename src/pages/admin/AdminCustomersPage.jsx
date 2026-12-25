import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchScopedCustomers, fetchScopedOrders, fetchSubadmins } from '../../lib/dataService';
import { formatINR, formatShortDate } from '../../lib/format';

export default function AdminCustomersPage() {
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [subadmins, setSubadmins] = useState([]);
  const [channelFilter, setChannelFilter] = useState('all');

  useEffect(() => {
    Promise.all([
      fetchScopedCustomers(profile),
      fetchScopedOrders(profile),
      fetchSubadmins(),
    ]).then(([c, o, s]) => {
      setCustomers(c);
      setOrders(o);
      setSubadmins(s);
    });
  }, [profile?.id]);

  const subadminMap = useMemo(() => {
    const m = {};
    subadmins.forEach((s) => (m[s.id] = s.full_name));
    return m;
  }, [subadmins]);

  const enriched = useMemo(() => {
    return customers
      .filter((c) => {
        if (channelFilter === 'direct' && c.subadmin_id) return false;
        if (channelFilter !== 'all' && channelFilter !== 'direct' && c.subadmin_id !== channelFilter) return false;
        return true;
      })
      .map((c) => {
        const cOrders = orders.filter((o) => o.customer_id === c.id && o.status !== 'cancelled');
        const spent = cOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
        return { ...c, orderCount: cOrders.length, totalSpent: spent };
      });
  }, [customers, orders, channelFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-slateink-900">{t('customers')}</h1>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="input-field w-48"
        >
          <option value="all">{t('allSubadminsFilter')}</option>
          <option value="direct">{t('directOnlyFilter')}</option>
          {subadmins.map((s) => (
            <option key={s.id} value={s.id}>
              {s.full_name}
            </option>
          ))}
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        <div tabIndex={0} role="region" aria-label={t('customers')} className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('fullName')}</th>
                <th className="px-5 py-3">{t('mobileNumber')}</th>
                <th className="px-5 py-3">{t('subadmins')}</th>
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
                  <td className="px-5 py-3.5 text-xs font-semibold text-forest-800">
                    {c.subadmin_id ? subadminMap[c.subadmin_id] || 'Subadmin' : t('directSalesLabel')}
                  </td>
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
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slateink-400">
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
