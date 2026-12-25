import { useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PackageSearch } from 'lucide-react';
import ProductCard from '../../components/shop/ProductCard';
import { useLanguage } from '../../context/LanguageContext';
import { useStore } from '../../context/StoreContext';
import { pickLocalized } from '../../lib/format';

export default function ShopPage() {
  const { subadminSlug } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t } = useLanguage();
  const { categories, products, loading } = useStore();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const selectedCategorySlug = searchParams.get('category') || 'all';

  const setCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const catObj = categories.find((c) => c.slug === selectedCategorySlug);

    let list = products.filter((p) => {
      if (selectedCategorySlug !== 'all' && catObj && p.category_id !== catObj.id) {
        return false;
      }
      if (!q) return true;
      return (
        String(p.name_en || '').toLowerCase().includes(q) ||
        String(p.name_hi || '').toLowerCase().includes(q) ||
        String(p.short_desc_en || '').toLowerCase().includes(q) ||
        String(p.short_desc_hi || '').toLowerCase().includes(q) ||
        String(p.origin_en || '').toLowerCase().includes(q)
      );
    });

    const minPrice = (prod) =>
      Math.min(...(prod.variants || []).map((v) => Number(v.price) || 0), Infinity);

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
    } else {
      list = [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }
    return list;
  }, [products, categories, selectedCategorySlug, query, sortBy]);

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-2 border-b border-ivory-300 pb-6">
        <h1 className="font-display text-3xl font-bold text-slateink-900">{t('shopPageTitle')}</h1>
        <p className="text-sm text-slateink-500">{t('shopPageSubtitle')}</p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedCategorySlug === 'all'
                ? 'bg-forest-700 text-white'
                : 'border border-ivory-300 bg-white text-slateink-600 hover:bg-forest-50 hover:text-forest-800'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                selectedCategorySlug === cat.slug
                  ? 'bg-forest-700 text-white'
                  : 'border border-ivory-300 bg-white text-slateink-600 hover:bg-forest-50 hover:text-forest-800'
              }`}
            >
              {pickLocalized(cat, 'name', lang)}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="input-field pl-9"
            />
          </div>
          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-slateink-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={t('sortLabel')}
              className="input-field pl-9 pr-8 sm:w-48"
            >
              <option value="featured">{t('sortFeatured')}</option>
              <option value="price_asc">{t('sortPriceLow')}</option>
              <option value="price_desc">{t('sortPriceHigh')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card-surface h-80 animate-pulse bg-ivory-200" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="card-surface mt-10 flex flex-col items-center justify-center px-6 py-16 text-center">
          <PackageSearch className="h-10 w-10 text-slateink-300" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-slateink-800">
            {t('noProductsFound')}
          </h2>
          <p className="mt-1 text-sm text-slateink-500">{t('noProductsDesc')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="btn-secondary mt-5"
          >
            {t('resetFilters')}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} subadminSlug={subadminSlug} />
          ))}
        </div>
      )}
    </div>
  );
}
