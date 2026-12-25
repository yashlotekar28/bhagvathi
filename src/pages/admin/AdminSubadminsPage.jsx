import { useEffect, useState } from 'react';
import { Copy, ExternalLink, MessageCircle, Pencil, Plus, Power, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchScopedOrders,
  fetchSubadmins,
  toggleSubadminStatus,
  upsertSubadmin,
} from '../../lib/dataService';
import { formatINR, getShareableUrl, slugify } from '../../lib/format';
import { buildSubadminShareMessage, buildWhatsAppUrl } from '../../lib/whatsapp';

const EMPTY_SUB = {
  id: null,
  full_name: '',
  slug: '',
  whatsapp_phone: '',
  city: '',
  email: '',
  password: '',
  is_active: true,
};

export default function AdminSubadminsPage() {
  const { profile } = useAuth();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [subadmins, setSubadmins] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SUB);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [s, o] = await Promise.all([fetchSubadmins(), fetchScopedOrders(profile)]);
    setSubadmins(s);
    setOrders(o);
  };

  useEffect(() => {
    load();
  }, [profile?.id]);

  const copyLink = async (slug) => {
    const url = getShareableUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    showToast(t('linkCopied'));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertSubadmin(form);
      await load();
      setModalOpen(false);
      showToast(t('subadminSaved'));
    } catch (err) {
      showToast(err.message || 'Could not save subadmin', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (sub) => {
    try {
      await toggleSubadminStatus(sub.id, !sub.is_active);
      await load();
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slateink-900">
            {t('manageSubadminsTitle')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slateink-500">
            {t('manageSubadminsSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_SUB);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('addSubadmin')}</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {subadmins.map((sub) => {
          const validOrders = orders.filter((o) => o.subadmin_id === sub.id && o.status !== 'cancelled');
          const revenue = validOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
          const storeUrl = getShareableUrl(sub.slug);
          const shareUrl = buildWhatsAppUrl(
            sub.whatsapp_phone,
            buildSubadminShareMessage(sub.full_name, storeUrl, lang)
          );

          return (
            <div key={sub.id} className="card-surface flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slateink-900">
                    {sub.full_name}
                  </h2>
                  <p className="text-xs text-slateink-500">
                    {sub.email} • {sub.whatsapp_phone}
                  </p>
                  {sub.city && <p className="mt-0.5 text-xs text-slateink-400">{sub.city}</p>}
                </div>
                <span
                  className={`badge-pill ${
                    sub.is_active
                      ? 'bg-forest-100 text-forest-700'
                      : 'bg-slateink-100 text-slateink-500'
                  }`}
                >
                  {sub.is_active ? t('active') : t('inactive')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-ivory-100 p-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slateink-400">
                    {t('totalRevenue')}
                  </p>
                  <p className="font-display text-lg font-bold text-forest-800">
                    {formatINR(revenue)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slateink-400">
                    {t('ordersCountLabel')}
                  </p>
                  <p className="font-display text-lg font-bold text-slateink-900">
                    {validOrders.length}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs">
                <span className="min-w-0 flex-1 truncate font-mono text-forest-800">{storeUrl}</span>
                <button
                  type="button"
                  onClick={() => copyLink(sub.slug)}
                  className="shrink-0 font-semibold text-forest-700 hover:underline"
                >
                  {t('copyLink')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a href={shareUrl} target="_blank" rel="noreferrer" className="btn-whatsapp px-3.5 py-2 text-xs">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{t('shareWhatsapp')}</span>
                </a>
                <a
                  href={`/s/${sub.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t('openLink')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ ...sub, password: '' });
                    setModalOpen(true);
                  }}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{t('edit')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(sub)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    sub.is_active
                      ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                      : 'border-forest-200 bg-forest-50 text-forest-700 hover:bg-forest-100'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>{sub.is_active ? t('disable') : t('enable')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slateink-900/45" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
              <h2 className="font-display text-lg font-bold text-slateink-900">
                {form.id ? t('editSubadmin') : t('addSubadmin')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slateink-500 hover:bg-ivory-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">{t('subadminName')} *</label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      full_name: name,
                      slug: prev.id ? prev.slug : slugify(name),
                    }));
                  }}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">{t('subadminSlug')} *</label>
                <div className="flex items-center rounded-xl border border-ivory-400 bg-ivory-50 pl-3">
                  <span className="text-xs font-semibold text-slateink-400">/s/</span>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className="w-full rounded-r-xl bg-white px-2.5 py-2.5 text-sm focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">{t('subadminWhatsapp')} *</label>
                <input
                  required
                  type="tel"
                  value={form.whatsapp_phone}
                  onChange={(e) => setForm({ ...form, whatsapp_phone: e.target.value })}
                  className="input-field"
                  placeholder="98XXXXXXXX"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">{t('subadminCity')}</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">{t('subadminEmail')} *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slateink-700">
                  {t('subadminPassword')} {form.id ? '(leave blank to keep)' : '*'}
                </label>
                <input
                  type="password"
                  required={!form.id}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  {t('cancel')}
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
