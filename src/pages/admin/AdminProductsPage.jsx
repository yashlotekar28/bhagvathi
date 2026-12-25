import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteProduct,
  fetchProducts,
  uploadProductImage,
  upsertProduct,
} from '../../lib/dataService';
import { formatINR, pickLocalized } from '../../lib/format';

const EMPTY_VARIANT = { label_en: '500 g', label_hi: '500 ग्राम', price: 250, mrp: 290, stock_qty: 50 };

function createEmptyProduct(categories) {
  return {
    id: null,
    category_id: categories[0]?.id || '',
    slug: '',
    name_en: '',
    name_hi: '',
    short_desc_en: '',
    short_desc_hi: '',
    description_en: '',
    description_hi: '',
    origin_en: '',
    origin_hi: '',
    image_url: '/images/product-haldi.svg',
    is_featured: false,
    is_active: true,
    variants: [{ ...EMPTY_VARIANT }],
  };
}

export default function AdminProductsPage() {
  const { categories, refreshCatalog } = useStore();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(() => createEmptyProduct(categories));
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const list = await fetchProducts({ includeInactive: true });
    setProducts(list);
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm(createEmptyProduct(categories));
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setForm({
      ...p,
      variants: (p.variants || []).length > 0 ? p.variants.map((v) => ({ ...v })) : [{ ...EMPTY_VARIANT }],
    });
    setModalOpen(true);
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadProductImage(file);
      setForm((prev) => ({ ...prev, image_url: url }));
    } catch (err) {
      showToast(err.message || 'Image upload failed', 'error');
    }
  };

  const handleVariantChange = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.variants];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, variants: next };
    });
  };

  const addVariantRow = () => {
    setForm((prev) => ({ ...prev, variants: [...prev.variants, { ...EMPTY_VARIANT }] }));
  };

  const removeVariantRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.length > 1 ? prev.variants.filter((_, i) => i !== idx) : prev.variants,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name_en.trim()) return;
    setSaving(true);
    try {
      await upsertProduct(form);
      await load();
      await refreshCatalog();
      setModalOpen(false);
      showToast(t('productSaved'));
    } catch (err) {
      showToast(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product from all stores?')) return;
    try {
      await deleteProduct(id);
      await load();
      await refreshCatalog();
      showToast(t('productDeleted'));
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slateink-900">
            {t('manageProductsTitle')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slateink-500">
            {t('manageProductsSubtitle')}
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('addProduct')}</span>
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div tabIndex={0} role="region" aria-label={t('manageProductsTitle')} className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase tracking-wider text-slateink-500">
              <tr>
                <th className="px-5 py-3">{t('products')}</th>
                <th className="px-5 py-3">{t('variantsTitle')}</th>
                <th className="px-5 py-3">{t('status')}</th>
                <th className="px-5 py-3 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-ivory-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image_url || '/images/product-haldi.svg'}
                        alt={pickLocalized(p, 'name', lang)}
                        className="h-12 w-12 rounded-xl border border-ivory-200 object-cover"
                      />
                      <div>
                        <p className="font-semibold text-slateink-900">{p.name_en}</p>
                        <p className="text-xs text-slateink-500">{p.name_hi}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(p.variants || []).map((v) => (
                        <span
                          key={v.id}
                          className="rounded-lg bg-ivory-200 px-2 py-0.5 text-[11px] font-semibold text-slateink-700"
                        >
                          {pickLocalized(v, 'label', lang)}: {formatINR(v.price)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`badge-pill ${
                        p.is_active
                          ? 'bg-forest-100 text-forest-700'
                          : 'bg-slateink-100 text-slateink-500'
                      }`}
                    >
                      {p.is_active ? t('active') : t('inactive')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-ivory-300 bg-white p-2 text-slateink-600 hover:bg-forest-50 hover:text-forest-700"
                        aria-label={t('edit')}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="rounded-lg border border-ivory-300 bg-white p-2 text-red-500 hover:bg-red-50"
                        aria-label={t('delete')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slateink-900/45" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
              <h2 className="font-display text-xl font-bold text-slateink-900">
                {form.id ? t('editProduct') : t('addProduct')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slateink-500 hover:bg-ivory-200"
                aria-label={t('close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('productNameEn')} *</label>
                  <input
                    required
                    value={form.name_en}
                    onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('productNameHi')}</label>
                  <input
                    value={form.name_hi}
                    onChange={(e) => setForm({ ...form, name_hi: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('categoryLabel')}</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {pickLocalized(c, 'name', lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('originEn')}</label>
                  <input
                    value={form.origin_en}
                    onChange={(e) => setForm({ ...form, origin_en: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('shortDescEn')}</label>
                  <input
                    value={form.short_desc_en}
                    onChange={(e) => setForm({ ...form, short_desc_en: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('shortDescHi')}</label>
                  <input
                    value={form.short_desc_hi}
                    onChange={(e) => setForm({ ...form, short_desc_hi: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('fullDescEn')}</label>
                  <textarea
                    rows={2}
                    value={form.description_en}
                    onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('fullDescHi')}</label>
                  <textarea
                    rows={2}
                    value={form.description_hi}
                    onChange={(e) => setForm({ ...form, description_hi: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[200px] flex-1">
                  <label className="mb-1 block text-xs font-bold text-slateink-700">{t('imageUrlLabel')}</label>
                  <input
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="input-field"
                  />
                </div>
                <label className="btn-secondary cursor-pointer">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{t('uploadImage')}</span>
                  <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-slateink-700">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-forest-700"
                  />
                  <span>{t('activeProductLabel')}</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="accent-forest-700"
                  />
                  <span>{t('featuredLabel')}</span>
                </label>
              </div>

              <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slateink-600">
                    {t('variantsTitle')}
                  </h3>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t('addVariant')}
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  {form.variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-12">
                      <input
                        placeholder={t('variantLabelEn')}
                        value={v.label_en}
                        onChange={(e) => handleVariantChange(idx, 'label_en', e.target.value)}
                        className="input-field sm:col-span-3"
                        required
                      />
                      <input
                        placeholder={t('variantLabelHi')}
                        value={v.label_hi}
                        onChange={(e) => handleVariantChange(idx, 'label_hi', e.target.value)}
                        className="input-field sm:col-span-3"
                      />
                      <input
                        type="number"
                        placeholder={t('priceLabel')}
                        value={v.price}
                        onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                        className="input-field sm:col-span-2"
                        required
                      />
                      <input
                        type="number"
                        placeholder={t('mrpLabel')}
                        value={v.mrp ?? ''}
                        onChange={(e) => handleVariantChange(idx, 'mrp', e.target.value)}
                        className="input-field sm:col-span-2"
                      />
                      <div className="flex items-center gap-1 sm:col-span-2">
                        <input
                          type="number"
                          placeholder={t('stockLabel')}
                          value={v.stock_qty}
                          onChange={(e) => handleVariantChange(idx, 'stock_qty', e.target.value)}
                          className="input-field"
                        />
                        {form.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVariantRow(idx)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            aria-label={t('removeItem')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-ivory-200 pt-4">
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
