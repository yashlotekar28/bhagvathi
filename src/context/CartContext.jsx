import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from './StoreContext';

const CartContext = createContext(null);

function getCartKey(scope) {
  return `bhagvathi_cart_${scope || 'direct'}_v1`;
}

function readCart(scope) {
  try {
    const raw = localStorage.getItem(getCartKey(scope));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { settings } = useStore();
  const [activeScope, setActiveScope] = useState('direct');
  const [items, setItems] = useState(() => readCart('direct'));
  const [isOpen, setIsOpen] = useState(false);

  const setScope = useCallback((nextScope) => {
    const normalized = nextScope || 'direct';
    setActiveScope((prev) => {
      if (prev === normalized) return prev;
      setItems(readCart(normalized));
      return normalized;
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(getCartKey(activeScope), JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, activeScope]);

  const addItem = useCallback((product, variant, quantity = 1) => {
    if (!product || !variant) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.variant_id === variant.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(99, next[idx].quantity + quantity),
          unit_price: Number(variant.price),
        };
        return next;
      }
      return [
        ...prev,
        {
          product_id: product.id,
          product_slug: product.slug,
          variant_id: variant.id,
          product_name_en: product.name_en,
          product_name_hi: product.name_hi,
          variant_label_en: variant.label_en,
          variant_label_hi: variant.label_hi,
          unit_price: Number(variant.price),
          image_url: product.image_url,
          quantity: Math.max(1, Math.min(99, quantity)),
        },
      ];
    });
    setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((variantId, nextQty) => {
    setItems((prev) => {
      if (nextQty <= 0) return prev.filter((i) => i.variant_id !== variantId);
      return prev.map((i) =>
        i.variant_id === variantId ? { ...i, quantity: Math.min(99, nextQty) } : i
      );
    });
  }, []);

  const removeItem = useCallback((variantId) => {
    setItems((prev) => prev.filter((i) => i.variant_id !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + Number(i.unit_price) * i.quantity, 0);
    const threshold = Number(settings?.free_shipping_threshold ?? 999);
    const baseFee = Number(settings?.shipping_fee ?? 60);
    const shippingFee = subtotal === 0 || subtotal >= threshold ? 0 : baseFee;
    const total = subtotal + shippingFee;
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const remainingForFree = Math.max(0, threshold - subtotal);
    const progressPct = threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;
    return { subtotal, shippingFee, total, itemCount, threshold, remainingForFree, progressPct };
  }, [items, settings]);

  const value = useMemo(
    () => ({
      activeScope,
      setScope,
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      ...totals,
    }),
    [activeScope, setScope, items, isOpen, addItem, updateQuantity, removeItem, clearCart, totals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
