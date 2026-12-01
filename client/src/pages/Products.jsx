import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeleton';
import EmptyState, { ErrorState } from '../components/EmptyState';

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const get = (k, d = '') => sp.get(k) || d;
  const set = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v === '' || v === false || v == null ? next.delete(k) : next.set(k, v)));
    if (!('page' in patch)) next.delete('page');
    setSp(next);
  };
  const [search, setSearch] = useState(get('search'));
  const [min, setMin] = useState(get('minPrice'));
  const [max, setMax] = useState(get('maxPrice'));
  const [showFilters, setShowFilters] = useState(false);
  const dSearch = useDebounce(search);

  useEffect(() => setSearch(get('search')), [sp.get('search')]); // eslint-disable-line
  useEffect(() => { if (dSearch !== get('search')) set({ search: dSearch }); }, [dSearch]); // eslint-disable-line

  const { data: cats } = useFetch('/categories');
  const params = { search: get('search'), category: get('category'), minPrice: get('minPrice'), maxPrice: get('maxPrice'), sort: get('sort', 'newest'), inStock: get('inStock'), page: get('page', 1), limit: 12 };
  const { data, loading, error, reload } = useFetch('/products', params);

  const clear = () => { setSearch(''); setMin(''); setMax(''); setSp({}); };
  const applyPrice = (e) => { e.preventDefault(); set({ minPrice: min, maxPrice: max }); };

  const filters = (
    <div className="space-y-6">
      <div>
        <h3 className="label">Category</h3>
        <div className="space-y-1.5 text-sm">
          <label className="flex cursor-pointer items-center gap-2"><input type="radio" name="cat" checked={!get('category')} onChange={() => set({ category: '' })} /> All categories</label>
          {(cats || []).map((c) => (
            <label key={c._id} className="flex cursor-pointer items-center gap-2"><input type="radio" name="cat" checked={get('category') === c._id} onChange={() => set({ category: c._id })} /> {c.name} <span className="text-xs text-slate-400">({c.productCount})</span></label>
          ))}
        </div>
      </div>
      <form onSubmit={applyPrice}>
        <h3 className="label">Price (₹)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" className="input" />
          <span className="text-slate-400">–</span>
          <input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" className="input" />
        </div>
        <button className="btn-outline mt-2 w-full">Apply price</button>
      </form>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={get('inStock') === 'true'} onChange={(e) => set({ inStock: e.target.checked ? 'true' : '' })} /> In stock only</label>
      <button onClick={clear} className="btn-outline w-full">Clear all filters</button>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block"><div className="card sticky top-24 p-5">{filters}</div></aside>
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="input pl-10" aria-label="Search products" />
          </div>
          <select value={get('sort', 'newest')} onChange={(e) => set({ sort: e.target.value })} className="input w-auto" aria-label="Sort">
            <option value="newest">Newest</option><option value="popular">Popularity</option><option value="rating">Top rated</option>
            <option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
          </select>
          <button className="btn-outline lg:hidden" onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal className="h-4 w-4" /> Filters</button>
        </div>
        {showFilters && <div className="card mb-4 p-5 lg:hidden">{filters}</div>}
        {data && <p className="mb-3 text-sm text-slate-500">{data.total} product{data.total !== 1 && 's'} found</p>}

        {loading ? <ProductGridSkeleton n={8} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.products.length === 0 ? (
          <EmptyState icon={Search} title="No products match your filters" text="Try a different search term or remove some filters." actionLabel="Clear filters" onAction={clear} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
            {data.pages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button className="btn-outline" disabled={data.page <= 1} onClick={() => set({ page: data.page - 1 })}><ChevronLeft className="h-4 w-4" />Prev</button>
                <span className="text-sm font-semibold">Page {data.page} of {data.pages}</span>
                <button className="btn-outline" disabled={data.page >= data.pages} onClick={() => set({ page: data.page + 1 })}>Next<ChevronRight className="h-4 w-4" /></button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
