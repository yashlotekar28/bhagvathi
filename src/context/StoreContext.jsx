import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchCategories, fetchProducts, fetchStoreSettings } from '../lib/dataService';
import { INITIAL_SETTINGS } from '../data/seedCatalog';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    try {
      const [s, c, p] = await Promise.all([
        fetchStoreSettings(),
        fetchCategories(),
        fetchProducts({ includeInactive: false }),
      ]);
      setSettings(s || INITIAL_SETTINGS);
      setCategories(c || []);
      setProducts(p || []);
    } catch (err) {
      console.error('Failed to load store data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    const handleUpdate = () => refreshCatalog();
    window.addEventListener('bhagvathi:db-updated', handleUpdate);
    return () => window.removeEventListener('bhagvathi:db-updated', handleUpdate);
  }, [refreshCatalog]);

  return (
    <StoreContext.Provider value={{ settings, categories, products, loading, refreshCatalog }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
