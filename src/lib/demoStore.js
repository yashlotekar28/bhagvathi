import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROFILES,
  INITIAL_SETTINGS,
} from '../data/seedCatalog';
import { cleanIndianPhone, slugify } from './format';

const STORAGE_KEY = 'bhagvathi_demo_db_v1';
const SESSION_KEY = 'bhagvathi_demo_session_v1';

function createInitialDb() {
  return {
    settings: INITIAL_SETTINGS,
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    profiles: INITIAL_PROFILES,
    customers: INITIAL_CUSTOMERS,
    orders: INITIAL_ORDERS,
  };
}

export function loadDemoDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialDb();
  }
}

export function saveDemoDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  window.dispatchEvent(new CustomEvent('bhagvathi:db-updated'));
}

export function getDemoSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { userId } = JSON.parse(raw);
    const db = loadDemoDb();
    const profile = db.profiles.find((p) => p.id === userId && p.is_active);
    if (!profile) return null;
    const { password, ...safeProfile } = profile;
    return safeProfile;
  } catch {
    return null;
  }
}

export function demoSignIn(email, password) {
  const db = loadDemoDb();
  const normalized = String(email || '').trim().toLowerCase();
  const user = db.profiles.find(
    (p) => p.email.toLowerCase() === normalized && p.password === password && p.is_active
  );
  if (!user) {
    throw new Error('Invalid email or password.');
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
  const { password: _pw, ...safeProfile } = user;
  return safeProfile;
}

export function demoSignOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function demoPlaceOrder({
  subadminSlug,
  customerName,
  customerPhone,
  addressLine,
  city,
  state,
  pinCode,
  notes,
  paymentMethod,
  items,
}) {
  const db = loadDemoDb();
  const cleanedPhone = cleanIndianPhone(customerPhone);

  let subadmin = null;
  if (subadminSlug) {
    subadmin = db.profiles.find(
      (p) => p.role === 'subadmin' && p.is_active && p.slug === subadminSlug.toLowerCase()
    );
    if (!subadmin) {
      throw new Error('Subadmin link is invalid or inactive.');
    }
  }

  const targetScopeId = subadmin ? subadmin.id : null;
  let customer = db.customers.find(
    (c) => (c.subadmin_id || null) === targetScopeId && c.phone === cleanedPhone
  );

  if (customer) {
    customer.full_name = customerName.trim();
    customer.address_line = addressLine.trim();
    customer.city = city.trim();
    customer.state = state.trim();
    customer.pin_code = pinCode.trim();
  } else {
    customer = {
      id: `cust-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      subadmin_id: targetScopeId,
      full_name: customerName.trim(),
      phone: cleanedPhone,
      address_line: addressLine.trim(),
      city: city.trim(),
      state: state.trim(),
      pin_code: pinCode.trim(),
      created_at: new Date().toISOString(),
    };
    db.customers.unshift(customer);
  }

  let subtotal = 0;
  const orderItems = [];

  for (const reqItem of items) {
    let foundProduct = null;
    let foundVariant = null;
    for (const p of db.products) {
      if (!p.is_active) continue;
      const v = (p.variants || []).find((x) => x.id === reqItem.variant_id && x.is_active !== false);
      if (v) {
        foundProduct = p;
        foundVariant = v;
        break;
      }
    }
    if (!foundProduct || !foundVariant) {
      throw new Error('One of the selected items is no longer available.');
    }
    const qty = Math.max(1, Math.min(99, Number(reqItem.quantity) || 1));
    const lineTotal = Number(foundVariant.price) * qty;
    subtotal += lineTotal;
    orderItems.push({
      product_id: foundProduct.id,
      variant_id: foundVariant.id,
      product_name_en: foundProduct.name_en,
      product_name_hi: foundProduct.name_hi,
      variant_label_en: foundVariant.label_en,
      variant_label_hi: foundVariant.label_hi,
      unit_price: Number(foundVariant.price),
      quantity: qty,
      line_total: lineTotal,
    });
  }

  const shippingFee =
    subtotal >= Number(db.settings.free_shipping_threshold || 0)
      ? 0
      : Number(db.settings.shipping_fee || 0);
  const totalAmount = subtotal + shippingFee;
  const orderNumber = `BG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const order = {
    id: `ord-${Date.now()}`,
    order_number: orderNumber,
    subadmin_id: targetScopeId,
    subadmin_name: subadmin ? subadmin.full_name : db.settings.brand_name_en,
    target_whatsapp: subadmin ? subadmin.whatsapp_phone : db.settings.main_whatsapp,
    customer_id: customer.id,
    customer_name: customerName.trim(),
    customer_phone: cleanedPhone,
    address_line: addressLine.trim(),
    city: city.trim(),
    state: state.trim(),
    pin_code: pinCode.trim(),
    notes: String(notes || '').trim(),
    payment_method: paymentMethod || 'whatsapp',
    status: 'new',
    subtotal,
    shipping_fee: shippingFee,
    total_amount: totalAmount,
    created_at: new Date().toISOString(),
    order_items: orderItems,
    items: orderItems,
  };

  db.orders.unshift(order);
  saveDemoDb(db);
  return order;
}

export function demoUpsertProduct(payload) {
  const db = loadDemoDb();
  const cleanSlug = slugify(payload.slug || payload.name_en) || `product-${Date.now()}`;
  const normalizedVariants = (payload.variants || []).map((v, idx) => ({
    id: v.id || `var-${Date.now()}-${idx}`,
    label_en: String(v.label_en || '').trim(),
    label_hi: String(v.label_hi || v.label_en || '').trim(),
    price: Number(v.price) || 0,
    mrp: v.mrp ? Number(v.mrp) : null,
    stock_qty: Number(v.stock_qty ?? 0),
    is_active: v.is_active !== false,
    sort_order: idx + 1,
  }));

  if (payload.id) {
    const idx = db.products.findIndex((p) => p.id === payload.id);
    if (idx !== -1) {
      db.products[idx] = {
        ...db.products[idx],
        ...payload,
        slug: cleanSlug,
        variants: normalizedVariants,
      };
      saveDemoDb(db);
      return db.products[idx];
    }
  }

  const newProduct = {
    id: `prod-${Date.now()}`,
    category_id: payload.category_id || db.categories[0]?.id || null,
    slug: cleanSlug,
    name_en: String(payload.name_en || '').trim(),
    name_hi: String(payload.name_hi || payload.name_en || '').trim(),
    short_desc_en: String(payload.short_desc_en || '').trim(),
    short_desc_hi: String(payload.short_desc_hi || payload.short_desc_en || '').trim(),
    description_en: String(payload.description_en || '').trim(),
    description_hi: String(payload.description_hi || payload.description_en || '').trim(),
    origin_en: String(payload.origin_en || '').trim(),
    origin_hi: String(payload.origin_hi || payload.origin_en || '').trim(),
    image_url: payload.image_url || '/images/product-haldi.svg',
    is_featured: Boolean(payload.is_featured),
    is_active: payload.is_active !== false,
    sort_order: db.products.length + 1,
    variants: normalizedVariants,
  };
  db.products.push(newProduct);
  saveDemoDb(db);
  return newProduct;
}

export function demoDeleteProduct(productId) {
  const db = loadDemoDb();
  db.products = db.products.filter((p) => p.id !== productId);
  saveDemoDb(db);
}

export function demoUpsertSubadmin(payload) {
  const db = loadDemoDb();
  const cleanSlug = slugify(payload.slug || payload.full_name);
  if (!cleanSlug) throw new Error('Valid slug is required.');
  const duplicate = db.profiles.find(
    (p) => p.slug === cleanSlug && p.id !== payload.id
  );
  if (duplicate) throw new Error('This link slug is already in use.');

  if (payload.id) {
    const idx = db.profiles.findIndex((p) => p.id === payload.id);
    if (idx !== -1) {
      db.profiles[idx] = {
        ...db.profiles[idx],
        full_name: payload.full_name.trim(),
        slug: cleanSlug,
        whatsapp_phone: cleanIndianPhone(payload.whatsapp_phone),
        city: String(payload.city || '').trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password ? payload.password : db.profiles[idx].password,
        is_active: payload.is_active !== false,
      };
      saveDemoDb(db);
      const { password, ...safe } = db.profiles[idx];
      return safe;
    }
  }

  const emailDup = db.profiles.find(
    (p) => p.email.toLowerCase() === String(payload.email || '').trim().toLowerCase()
  );
  if (emailDup) throw new Error('Email already exists.');

  const newSub = {
    id: `sub-${Date.now()}`,
    role: 'subadmin',
    full_name: payload.full_name.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password || 'partner123',
    slug: cleanSlug,
    whatsapp_phone: cleanIndianPhone(payload.whatsapp_phone),
    city: String(payload.city || '').trim(),
    is_active: payload.is_active !== false,
    created_at: new Date().toISOString(),
  };
  db.profiles.push(newSub);
  saveDemoDb(db);
  const { password, ...safe } = newSub;
  return safe;
}

export function demoToggleSubadmin(id, isActive) {
  const db = loadDemoDb();
  const target = db.profiles.find((p) => p.id === id && p.role === 'subadmin');
  if (target) {
    target.is_active = isActive;
    saveDemoDb(db);
  }
}

export function demoUpdateOrderStatus(orderId, status, actor) {
  const db = loadDemoDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  // Enforce strict isolation even in Demo Mode
  if (actor.role === 'subadmin' && order.subadmin_id !== actor.id) {
    throw new Error('Unauthorized: cannot modify another partner order.');
  }
  order.status = status;
  saveDemoDb(db);
  return order;
}

export function demoUpdateSettings(updates) {
  const db = loadDemoDb();
  db.settings = {
    ...db.settings,
    ...updates,
    free_shipping_threshold: Number(updates.free_shipping_threshold ?? db.settings.free_shipping_threshold),
    shipping_fee: Number(updates.shipping_fee ?? db.settings.shipping_fee),
  };
  saveDemoDb(db);
  return db.settings;
}
