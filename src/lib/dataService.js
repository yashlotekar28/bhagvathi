import { isSupabaseConfigured, supabase } from './supabase';
import {
  demoDeleteProduct,
  demoPlaceOrder,
  demoSignIn,
  demoSignOut,
  demoToggleSubadmin,
  demoUpdateOrderStatus,
  demoUpdateSettings,
  demoUpsertProduct,
  demoUpsertSubadmin,
  getDemoSession,
  loadDemoDb,
} from './demoStore';
import { slugify } from './format';

/**
 * Unified data layer.
 * Uses real Supabase + PostgreSQL RLS when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured.
 * Automatically falls back to localStorage-backed Demo Mode otherwise.
 */

// ─── Settings ────────────────────────────────────────────────────────────────
export async function fetchStoreSettings() {
  if (!isSupabaseConfigured) {
    return loadDemoDb().settings;
  }
  const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return data;
}

export async function saveStoreSettings(updates) {
  if (!isSupabaseConfigured) {
    return demoUpdateSettings(updates);
  }
  const { data, error } = await supabase
    .from('store_settings')
    .update({
      brand_name_en: updates.brand_name_en,
      brand_name_hi: updates.brand_name_hi,
      tagline_en: updates.tagline_en,
      tagline_hi: updates.tagline_hi,
      main_whatsapp: updates.main_whatsapp,
      contact_email: updates.contact_email,
      contact_city_en: updates.contact_city_en,
      contact_city_hi: updates.contact_city_hi,
      free_shipping_threshold: Number(updates.free_shipping_threshold) || 0,
      shipping_fee: Number(updates.shipping_fee) || 0,
      upi_id: updates.upi_id || '',
    })
    .eq('id', 1)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Public Catalog ──────────────────────────────────────────────────────────
export async function fetchCategories() {
  if (!isSupabaseConfigured) {
    return [...loadDemoDb().categories].sort((a, b) => a.sort_order - b.sort_order);
  }
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function fetchProducts({ includeInactive = false } = {}) {
  if (!isSupabaseConfigured) {
    const db = loadDemoDb();
    return db.products
      .filter((p) => (includeInactive ? true : p.is_active))
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }
  let query = supabase
    .from('products')
    .select('*, variants:product_variants(*)')
    .order('sort_order', { ascending: true });

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((p) => ({
    ...p,
    variants: (p.variants || [])
      .filter((v) => (includeInactive ? true : v.is_active))
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)),
  }));
}

export async function fetchSubadminBySlug(slug) {
  if (!slug) return null;
  const clean = slug.toLowerCase().trim();
  if (!isSupabaseConfigured) {
    const db = loadDemoDb();
    const sub = db.profiles.find(
      (p) => p.role === 'subadmin' && p.is_active && p.slug === clean
    );
    if (!sub) return null;
    const { password, email, ...publicFields } = sub;
    return publicFields;
  }
  const { data, error } = await supabase
    .from('public_subadmins')
    .select('*')
    .eq('slug', clean)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── Order Placement ─────────────────────────────────────────────────────────
export async function placeOrder(payload) {
  if (!isSupabaseConfigured) {
    return demoPlaceOrder(payload);
  }
  const { data, error } = await supabase.rpc('place_order', {
    p_subadmin_slug: payload.subadminSlug || null,
    p_customer_name: payload.customerName,
    p_customer_phone: payload.customerPhone,
    p_address_line: payload.addressLine,
    p_city: payload.city,
    p_state: payload.state,
    p_pin_code: payload.pinCode,
    p_notes: payload.notes || '',
    p_payment_method: payload.paymentMethod || 'whatsapp',
    p_items: payload.items.map((i) => ({
      variant_id: i.variant_id,
      quantity: i.quantity,
    })),
  });
  if (error) throw error;
  return { ...data, order_items: data.items };
}

// ─── Authentication ──────────────────────────────────────────────────────────
export async function getCurrentProfile() {
  if (!isSupabaseConfigured) {
    return getDemoSession();
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, full_name, email, slug, whatsapp_phone, city, is_active, created_at')
    .eq('id', user.id)
    .single();
  if (error || !data?.is_active) return null;
  return data;
}

export async function signIn(email, password) {
  if (!isSupabaseConfigured) {
    return demoSignIn(email, password);
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('id, role, full_name, email, slug, whatsapp_phone, city, is_active, created_at')
    .eq('id', data.user.id)
    .single();
  if (profErr || !profile?.is_active) {
    await supabase.auth.signOut();
    throw new Error('Your account is inactive or missing a profile.');
  }
  return profile;
}

export async function signOut() {
  if (!isSupabaseConfigured) {
    demoSignOut();
    return;
  }
  await supabase.auth.signOut();
}

// ─── Main Admin: Products & Image Upload ─────────────────────────────────────
export async function uploadProductImage(file) {
  if (!isSupabaseConfigured) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  }
  const ext = file.name.split('.').pop();
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(filePath, file, {
    upsert: true,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function upsertProduct(payload) {
  if (!isSupabaseConfigured) {
    return demoUpsertProduct(payload);
  }
  const cleanSlug = slugify(payload.slug || payload.name_en) || `product-${Date.now()}`;
  const productRow = {
    category_id: payload.category_id || null,
    slug: cleanSlug,
    name_en: payload.name_en.trim(),
    name_hi: (payload.name_hi || payload.name_en).trim(),
    short_desc_en: (payload.short_desc_en || '').trim(),
    short_desc_hi: (payload.short_desc_hi || payload.short_desc_en || '').trim(),
    description_en: (payload.description_en || '').trim(),
    description_hi: (payload.description_hi || payload.description_en || '').trim(),
    origin_en: (payload.origin_en || '').trim(),
    origin_hi: (payload.origin_hi || payload.origin_en || '').trim(),
    image_url: payload.image_url || '/images/product-haldi.svg',
    is_featured: Boolean(payload.is_featured),
    is_active: payload.is_active !== false,
  };

  let productId = payload.id;
  if (productId) {
    const { error } = await supabase.from('products').update(productRow).eq('id', productId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase.from('products').insert(productRow).select('id').single();
    if (error) throw error;
    productId = data.id;
  }

  // Sync variants
  const existingIds = (payload.variants || []).map((v) => v.id).filter(Boolean);
  if (existingIds.length > 0) {
    await supabase
      .from('product_variants')
      .delete()
      .eq('product_id', productId)
      .not('id', 'in', `(${existingIds.join(',')})`);
  } else {
    await supabase.from('product_variants').delete().eq('product_id', productId);
  }

  for (let i = 0; i < (payload.variants || []).length; i++) {
    const v = payload.variants[i];
    const row = {
      product_id: productId,
      label_en: v.label_en.trim(),
      label_hi: (v.label_hi || v.label_en).trim(),
      price: Number(v.price) || 0,
      mrp: v.mrp ? Number(v.mrp) : null,
      stock_qty: Number(v.stock_qty ?? 0),
      is_active: v.is_active !== false,
      sort_order: i + 1,
    };
    if (v.id) {
      const { error } = await supabase.from('product_variants').update(row).eq('id', v.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('product_variants').insert(row);
      if (error) throw error;
    }
  }
  return productId;
}

export async function deleteProduct(productId) {
  if (!isSupabaseConfigured) {
    demoDeleteProduct(productId);
    return;
  }
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw error;
}

// ─── Main Admin: Subadmins ───────────────────────────────────────────────────
export async function fetchSubadmins() {
  if (!isSupabaseConfigured) {
    return loadDemoDb()
      .profiles.filter((p) => p.role === 'subadmin')
      .map(({ password, ...safe }) => safe);
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, full_name, email, slug, whatsapp_phone, city, is_active, created_at')
    .eq('role', 'subadmin')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function upsertSubadmin(payload) {
  if (!isSupabaseConfigured) {
    return demoUpsertSubadmin(payload);
  }
  if (payload.id) {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: payload.full_name.trim(),
        slug: slugify(payload.slug),
        whatsapp_phone: payload.whatsapp_phone.trim(),
        city: (payload.city || '').trim(),
        is_active: payload.is_active !== false,
      })
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  // Creating a new Auth account via deployed Edge Function
  const { data, error } = await supabase.functions.invoke('create-subadmin', {
    body: {
      full_name: payload.full_name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      slug: slugify(payload.slug),
      whatsapp_phone: payload.whatsapp_phone.trim(),
      city: (payload.city || '').trim(),
    },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function toggleSubadminStatus(id, isActive) {
  if (!isSupabaseConfigured) {
    demoToggleSubadmin(id, isActive);
    return;
  }
  const { error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', id);
  if (error) throw error;
}

// ─── Orders & Customers (Strictly Scoped by Actor Role) ──────────────────────
export async function fetchScopedOrders(actor) {
  if (!actor) return [];
  if (!isSupabaseConfigured) {
    const db = loadDemoDb();
    const list =
      actor.role === 'main_admin'
        ? db.orders
        : db.orders.filter((o) => o.subadmin_id === actor.id);
    return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  let query = supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  // Double guard alongside Postgres RLS
  if (actor.role === 'subadmin') {
    query = query.eq('subadmin_id', actor.id);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchScopedCustomers(actor) {
  if (!actor) return [];
  if (!isSupabaseConfigured) {
    const db = loadDemoDb();
    const list =
      actor.role === 'main_admin'
        ? db.customers
        : db.customers.filter((c) => c.subadmin_id === actor.id);
    return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  let query = supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false });

  if (actor.role === 'subadmin') {
    query = query.eq('subadmin_id', actor.id);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function updateOrderStatus(orderId, status, actor) {
  if (!isSupabaseConfigured) {
    return demoUpdateOrderStatus(orderId, status, actor);
  }
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
