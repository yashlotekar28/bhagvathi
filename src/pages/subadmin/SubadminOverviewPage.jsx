import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Copy,
  MessageCircle,
  ExternalLink,
  Lock,
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { fetchScopedCustomers, fetchScopedOrders } from '../../lib/dataService';
import { formatDateTime, formatINR, getShareableUrl } from '../../lib/format';
import { buildSubadminShareMessage, buildWhatsAppUrl } from '../../lib/whatsapp';

export default function SubadminOverviewPage() {
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  const load = async () => {
    const [o, c] = await Promise.all([
      fetchScopedOrders(profile),
      fetchScopedCustomers(profile),
    ]);
    setOrders(o);
    setCustomers(c);
  };

  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener('bhagvathi:db-updated', handler);
    return () => window.removeEventListener('bhagvathi:db-updated', handler);
  }, [profile?.id]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalSales = validOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    return {
      totalSales,
      totalOrders: orders.length,
      newOrders: orders.filter((o) => o.status === 'new').length,
      totalCustomers: customers.length,
    };
  }, [orders, customers]);

  const storeUrl = getShareableUrl(profile?.slug);
  const waShareUrl = buildWhatsAppUrl(
    '',
    buildSubadminShareMessage(profile?.full_name || 'Partner', storeUrl, lang)
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
    } catch {
      // ignore
    }
    showToast(t('linkCopied'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slateink-900">
            {t('subadminWelcome')}, {profile?.full_name}
          </h1>
          <p className="text-sm text-slateink-500">{t('mySalesTitle')}</p>
        </div>
        <span className="badge-pill bg-forest-50 text-forest-700 ring-1 ring-forest-200">
          <Lock className="h-3 w-3" aria-hidden="true" />
          {t('isolationBadge')}
        </span>
      </div>

      {/* Shareable Storefront Link Card */}
      <section className="rounded-3xl bg-gradient-to-br from-forest-800 to-forest-700 p-6 text-white shadow-elevated">
        <h2 className="font-display text-lg font-bold">{t('myStoreLinkTitle')}</h2>
        <p className="mt-1 max-w-2xl text-sm text-forest-100/90">{t('myStoreLinkDesc')}</p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1 rounded-xl bg-white/15 px-4 py-2.5 font-mono text-sm text-white ring-1 ring-white/20">
            <span className="block truncate">{storeUrl}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-forest-900 transition hover:bg-ivory-100"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('copyLink')}</span>
            </button>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp px-4 py-2.5 text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('shareWhatsapp')}</span>
            </a>
            <a
              href={`/s/${profile?.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('openLink')}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Personal KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={IndianRupee}
          label={t('totalRevenue')}
          value={formatINR(metrics.totalSales)}
          tone="forest"
        />
        <StatCard
          icon={ShoppingBag}
          label={t('myOrdersTitle')}
          value={metrics.totalOrders}
          hint={`${metrics.newOrders} ${t('status_new')}`}
          tone="saffron"
        />
        <StatCard
          icon={Users}
          label={t('myCustomersTitle')}
          value={metrics.totalCustomers}
          tone="blue"
        />
      </div>

      {/* Recent Personal Orders */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-slateink-900">{t('recentOrders')}</h2>
          <Link to="/subadmin/orders" className="text-xs font-semibold text-forest-700 hover:underline">
            {t('viewAllProducts')}
          </Link>
        </div>

        <div tabIndex={0} role="region" aria-label={t('recentOrders')} className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('orderNumberLabel')}</th>
                <th className="px-5 py-3">{t('customers')}</th>
                <th className="px-5 py-3">{t('status')}</th>
                <th className="px-5 py-3 text-right">{t('total')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-ivory-50">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slateink-900">{o.order_number}</p>
                    <p className="text-[11px] text-slateink-400">{formatDateTime(o.created_at, lang)}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-slateink-800">{o.customer_name}</p>
                    <p className="text-xs text-slateink-400">{o.customer_phone}</p>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-display font-bold text-forest-800">
                    {formatINR(o.total_amount)}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-slateink-400">
                    {t('noOrdersYet')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
