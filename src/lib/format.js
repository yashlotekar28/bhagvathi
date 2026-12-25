export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function cleanIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

export function isValidIndianPhone(phone) {
  return /^[6-9]\d{9}$/.test(cleanIndianPhone(phone));
}

export function isValidPinCode(pin) {
  return /^\d{6}$/.test(String(pin || '').trim());
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function formatShortDate(iso, lang = 'en') {
  if (!iso) return '—';
  const date = new Date(iso);
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso, lang = 'en') {
  if (!iso) return '—';
  const date = new Date(iso);
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function getStoreBasePath(subadminSlug) {
  return subadminSlug ? `/s/${subadminSlug}` : '';
}

export function getShareableUrl(subadminSlug, subPath = '') {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const base = getStoreBasePath(subadminSlug);
  const normalized = subPath ? (subPath.startsWith('/') ? subPath : `/${subPath}`) : '';
  return `${origin}${base}${normalized}`;
}

export function pickLocalized(obj, key, lang = 'en') {
  if (!obj) return '';
  if (lang === 'hi') {
    return obj[`${key}_hi`] || obj[`${key}_en`] || obj[key] || '';
  }
  return obj[`${key}_en`] || obj[`${key}_hi`] || obj[key] || '';
}
