import { useState } from 'react';
import { Save } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { saveStoreSettings } from '../../lib/dataService';

export default function AdminSettingsPage() {
  const { settings, refreshCatalog } = useStore();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [form, setForm] = useState({ ...settings });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveStoreSettings(form);
      await refreshCatalog();
      showToast(t('settingsSaved'));
    } catch (err) {
      showToast(err.message || 'Could not save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slateink-900">
          {t('storeSettingsTitle')}
        </h1>
        <p className="mt-1 text-sm text-slateink-500">{t('storeSettingsSubtitle')}</p>
      </div>

      <form onSubmit={handleSave} className="card-surface space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">Brand Name (EN)</label>
            <input
              value={form.brand_name_en || ''}
              onChange={(e) => setForm({ ...form, brand_name_en: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">Brand Name (HI)</label>
            <input
              value={form.brand_name_hi || ''}
              onChange={(e) => setForm({ ...form, brand_name_hi: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">
              {t('mainWhatsappLabel')}
            </label>
            <input
              value={form.main_whatsapp || ''}
              onChange={(e) => setForm({ ...form, main_whatsapp: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">
              {t('contactEmailLabel')}
            </label>
            <input
              type="email"
              value={form.contact_email || ''}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">
              {t('freeShippingThresholdLabel')}
            </label>
            <input
              type="number"
              value={form.free_shipping_threshold ?? 999}
              onChange={(e) => setForm({ ...form, free_shipping_threshold: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slateink-700">
              {t('shippingFeeLabel')}
            </label>
            <input
              type="number"
              value={form.shipping_fee ?? 60}
              onChange={(e) => setForm({ ...form, shipping_fee: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slateink-700">{t('upiIdLabel')}</label>
            <input
              value={form.upi_id || ''}
              onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{t('save')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
