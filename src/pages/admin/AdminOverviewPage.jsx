import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  UserCheck,
  Package,
  Copy,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchScopedCustomers,
  fetchScopedOrders,
  fetchSubadmins,
} from '../../lib/dataService';
import { formatDateTime, formatINR, getShareableUrl } from '../../lib/format';

export default function AdminOverviewPage() {
  const { profile } = useAuth();
  const { products } = useStore();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [subadmins, setSubadmins] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [o, c, s] = await Promise.all([
        fetchScopedOrders(profile),
        fetchScopedCustomers(profile),
        fetchSubadmins(),
      ]);
      setOrders(o);
      setCustomers(c);
      setSubadmins(s);
    } finally {
      setLoading(false);
    }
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

    // Breakdown by channel: Direct (Main) + each Subadmin
    const directOrders = validOrders.filter((o) => !o.subadmin_id);
    const directSales = directOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const directCustomers = customers.filter((c) => !c.subadmin_id).length;

    const subadminBreakdown = subadmins.map((sub) => {
      const subOrders = validOrders.filter((o) => o.subadmin_id === sub.id);
      const subSales = subOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
      const subCustomerCount = customers.filter((c) => c.subadmin_id === sub.id).length;
      return {
        ...sub,
        orderCount: subOrders.length,
        sales: subSales,
        customerCount: subCustomerCount,
      };
    });

    return {
      totalSales,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      activeSubadmins: subadmins.filter((s) => s.is_active).length,
      directOrders: directOrders.length,
      directSales,
      directCustomers,
      subadminBreakdown: subadminBreakdown.sort((a, b) => b.sales - a.sales),
    };
  }, [orders, customers, subadmins]);

  const subadminNameById = useMemo(() => {
    const map = {};
    subadmins.forEach((s) => {
      map[s.id] = s.full_name;
    });
    return map;
  }, [subadmins]);

  const copyLink = async (slug) => {
    const url = getShareableUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('linkCopied'));
    } catch {
      showToast(t('linkCopied'));
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-ivory-200" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slateink-900">{t('overview')}</h1>
        <p className="text-sm text-slateink-500">
          {t('directStore')} • {t('salesBySubadmin')}
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={IndianRupee}
          label={t('totalRevenue')}
          value={formatINR(metrics.totalSales)}
          tone="forest"
        />
        <StatCard
          icon={ShoppingBag}
          label={t('totalOrders')}
          value={metrics.totalOrders}
          tone="saffron"
        />
        <StatCard
          icon={Users}
          label={t('totalCustomers')}
          value={metrics.totalCustomers}
          tone="blue"
        />
        <StatCard
          icon={UserCheck}
          label={t('activeSubadmins')}
          value={metrics.activeSubadmins}
          tone="forest"
        />
        <StatCard
          icon={Package}
          label={t('activeProducts')}
          value={products.length}
          tone="slate"
        />
      </div>

      {/* Sales by Subadmin Breakdown Table */}
      <section className="card-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ivory-200 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-slateink-900">
            {t('salesBySubadmin')}
          </h2>
          <Link
            to="/admin/subadmins"
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
          >
            <span>{t('subadmins')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div tabIndex={0} role="region" aria-label={t('salesBySubadmin')} className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('subadminName')}</th>
                <th className="px-5 py-3">{t('status')}</th>
                <th className="px-5 py-3 text-right">{t('ordersCountLabel')}</th>
                <th className="px-5 py-3 text-right">{t('totalCustomers')}</th>
                <th className="px-5 py-3 text-right">{t('totalRevenue')}</th>
                <th className="px-5 py-3 text-right">{t('subadminStoreLink')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {/* Primary store row */}
              <tr className="bg-forest-50/40">
                <td className="px-5 py-3.5 font-semibold text-forest-900">
                  {t('directSalesLabel')}
                </td>
                <td className="px-5 py-3.5">
                  <span className="badge-pill bg-forest-100 text-forest-700">{t('active')}</span>
                </td>
                <td className="px-5 py-3.5 text-right font-semibold">{metrics.directOrders}</td>
                <td className="px-5 py-3.5 text-right">{metrics.directCustomers}</td>
                <td className="px-5 py-3.5 text-right font-display font-bold text-forest-800">
                  {formatINR(metrics.directSales)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => copyLink(null)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-forest-700 ring-1 ring-ivory-300 hover:bg-forest-50"
                  >
                    <Copy className="h-3 w-3" />
                    <span>/</span>
                  </button>
                </td>
              </tr>

              {metrics.subadminBreakdown.map((sub) => (
                <tr key={sub.id} className="hover:bg-ivory-50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slateink-900">{sub.full_name}</p>
                    <p className="text-xs text-slateink-400">{sub.city || sub.whatsapp_phone}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`badge-pill ${
                        sub.is_active
                          ? 'bg-forest-100 text-forest-700'
                          : 'bg-slateink-100 text-slateink-500'
                      }`}
                    >
                      {sub.is_active ? t('active') : t('inactive')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold">{sub.orderCount}</td>
                  <td className="px-5 py-3.5 text-right">{sub.customerCount}</td>
                  <td className="px-5 py-3.5 text-right font-display font-bold text-forest-800">
                    {formatINR(sub.sales)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyLink(sub.slug)}
                        className="inline-flex items-center gap-1 rounded-lg bg-ivory-100 px-2.5 py-1 text-xs font-semibold text-slateink-700 hover:bg-forest-50 hover:text-forest-800"
                      >
                        <Copy className="h-3 w-3" />
                        <span>/s/{sub.slug}</span>
                      </button>
                      <a
                        href={`/s/${sub.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-slateink-400 hover:bg-ivory-200 hover:text-forest-700"
                        aria-label={t('openLink')}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-slateink-900">{t('recentOrders')}</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-forest-700 hover:underline">
            {t('viewAllProducts')}
          </Link>
        </div>
        <div tabIndex={0} role="region" aria-label={t('recentOrders')} className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('orderNumberLabel')}</th>
                <th className="px-5 py-3">{t('customers')}</th>
                <th className="px-5 py-3">{t('subadmins')}</th>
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
                  <td className="px-5 py-3 text-xs font-semibold text-slateink-600">
                    {o.subadmin_id ? subadminNameById[o.subadmin_id] || 'Subadmin' : t('directSalesLabel')}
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
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slateink-400">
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
