import { useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ShoppingBag, MessageCircle, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { placeOrder } from '../../lib/dataService';
import {
  formatINR,
  getStoreBasePath,
  isValidIndianPhone,
  isValidPinCode,
  pickLocalized,
} from '../../lib/format';

export default function CheckoutPage() {
  const { subadmin, subadminSlug } = useOutletContext();
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const basePath = getStoreBasePath(subadminSlug);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    addressLine: '',
    city: '',
    state: 'Maharashtra',
    pinCode: '',
    notes: '',
    paymentMethod: 'whatsapp',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const fieldRefs = useRef({});

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="card-surface mx-auto max-w-md p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-slateink-300" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-slateink-900">
            {t('cartEmptyTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-slateink-500">{t('cartEmptyDesc')}</p>
          <Link to={`${basePath}/shop`} className="btn-primary mt-6">
            {t('emptyCartAction')}
          </Link>
        </div>
      </div>
    );
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.customerName.trim().length < 2) next.customerName = t('errName');
    if (!isValidIndianPhone(form.customerPhone)) next.customerPhone = t('errPhone');
    if (form.addressLine.trim().length < 5) next.addressLine = t('errAddress');
    if (form.city.trim().length < 2) next.city = t('errCity');
    if (form.state.trim().length < 2) next.state = t('errState');
    if (!isValidPinCode(form.pinCode)) next.pinCode = t('errPin');
    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey && fieldRefs.current[firstKey]) {
      fieldRefs.current[firstKey].focus();
    }
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast(t('checkoutFixErrors'), 'error');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        subadminSlug: subadminSlug || null,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        addressLine: form.addressLine,
        city: form.city,
        state: form.state,
        pinCode: form.pinCode,
        notes: form.notes,
        paymentMethod: form.paymentMethod,
        items: items.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
      });
      clearCart();
      navigate(`${basePath}/order-confirmation`, { state: { order } });
    } catch (err) {
      showToast(err.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-slateink-900">{t('checkoutTitle')}</h1>
        <p className="mt-1 text-sm text-slateink-500">{t('checkoutSubtitle')}</p>
        {subadmin && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-saffron-50 px-3 py-1.5 text-xs font-semibold text-saffron-700 ring-1 ring-saffron-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('sendingToLabel')}: {subadmin.full_name}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-12">
        <div className="card-surface space-y-5 p-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('fullName')} *
              </label>
              <input
                ref={(el) => (fieldRefs.current.customerName = el)}
                id="customerName"
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-invalid={Boolean(errors.customerName)}
                aria-describedby={errors.customerName ? 'err-customerName' : undefined}
                value={form.customerName}
                onChange={(e) => updateField('customerName', e.target.value)}
                className={`input-field ${errors.customerName ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.customerName && (
                <p id="err-customerName" className="mt-1 text-xs font-medium text-red-600">
                  {errors.customerName}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="customerPhone" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('mobileNumber')} *
              </label>
              <input
                ref={(el) => (fieldRefs.current.customerPhone = el)}
                id="customerPhone"
                name="tel"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                required
                aria-invalid={Boolean(errors.customerPhone)}
                aria-describedby={errors.customerPhone ? 'err-customerPhone' : undefined}
                value={form.customerPhone}
                onChange={(e) => updateField('customerPhone', e.target.value)}
                placeholder="98XXXXXXXX"
                className={`input-field ${errors.customerPhone ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.customerPhone && (
                <p id="err-customerPhone" className="mt-1 text-xs font-medium text-red-600">
                  {errors.customerPhone}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="addressLine" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('addressLine')} *
              </label>
              <textarea
                ref={(el) => (fieldRefs.current.addressLine = el)}
                id="addressLine"
                name="street-address"
                rows={2}
                autoComplete="street-address"
                required
                aria-invalid={Boolean(errors.addressLine)}
                aria-describedby={errors.addressLine ? 'err-addressLine' : undefined}
                value={form.addressLine}
                onChange={(e) => updateField('addressLine', e.target.value)}
                className={`input-field ${errors.addressLine ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.addressLine && (
                <p id="err-addressLine" className="mt-1 text-xs font-medium text-red-600">
                  {errors.addressLine}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="city" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('city')} *
              </label>
              <input
                ref={(el) => (fieldRefs.current.city = el)}
                id="city"
                name="city"
                type="text"
                autoComplete="address-level2"
                required
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'err-city' : undefined}
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className={`input-field ${errors.city ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.city && (
                <p id="err-city" className="mt-1 text-xs font-medium text-red-600">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="state" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('state')} *
              </label>
              <input
                ref={(el) => (fieldRefs.current.state = el)}
                id="state"
                name="state"
                type="text"
                autoComplete="address-level1"
                required
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? 'err-state' : undefined}
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className={`input-field ${errors.state ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.state && (
                <p id="err-state" className="mt-1 text-xs font-medium text-red-600">
                  {errors.state}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pinCode" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('pinCode')} *
              </label>
              <input
                ref={(el) => (fieldRefs.current.pinCode = el)}
                id="pinCode"
                name="postal-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                required
                aria-invalid={Boolean(errors.pinCode)}
                aria-describedby={errors.pinCode ? 'err-pinCode' : undefined}
                value={form.pinCode}
                onChange={(e) => updateField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="411001"
                className={`input-field ${errors.pinCode ? 'border-red-400 ring-1 ring-red-200' : ''}`}
              />
              {errors.pinCode && (
                <p id="err-pinCode" className="mt-1 text-xs font-medium text-red-600">
                  {errors.pinCode}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-1.5 block text-xs font-bold text-slateink-700">
                {t('orderNotes')}
              </label>
              <textarea
                id="notes"
                rows={2}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder={t('orderNotesPlaceholder')}
                className="input-field"
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-bold text-slateink-700">
              {t('paymentPreference')}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { id: 'whatsapp', label: t('payWhatsapp') },
                { id: 'cod', label: t('payCod') },
                { id: 'upi', label: t('payUpi') },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    form.paymentMethod === opt.id
                      ? 'border-forest-700 bg-forest-50 text-forest-800'
                      : 'border-ivory-300 bg-white text-slateink-600 hover:bg-ivory-100'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    checked={form.paymentMethod === opt.id}
                    onChange={() => updateField('paymentMethod', opt.id)}
                    className="accent-forest-700"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="card-surface sticky top-24 p-6">
            <h2 className="font-display text-lg font-bold text-slateink-900">
              {t('orderSummary')}
            </h2>

            <ul className="mt-4 divide-y divide-ivory-200">
              {items.map((item) => (
                <li key={item.variant_id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slateink-800">
                      {pickLocalized(item, 'product_name', lang)}
                    </p>
                    <p className="text-xs text-slateink-500">
                      {pickLocalized(item, 'variant_label', lang)} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slateink-900">
                    {formatINR(item.unit_price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-ivory-200 pt-4 text-sm">
              <div className="flex justify-between text-slateink-600">
                <span>{t('subtotal')}</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slateink-600">
                <span>{t('shipping')}</span>
                <span className={shippingFee === 0 ? 'font-semibold text-forest-700' : ''}>
                  {shippingFee === 0 ? t('freeShipping') : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-ivory-200 pt-2.5 font-display text-lg font-bold text-slateink-900">
                <span>{t('total')}</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-whatsapp mt-6 w-full py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? t('placingOrder') : t('placeOrderBtn')}</span>
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
