import { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import { ErrorState } from '../../components/EmptyState';
import { money } from '../../utils/format';

const blank = { name: '', description: '', price: '', discountPercentage: 0, category: '', brand: '', stock: 0, lowStockThreshold: 10, featured: false, imageUrls: '' };

function ProductForm({ product, categories, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(product ? { ...blank, ...product, category: product.category?._id || '', imageUrls: '' } : blank);
  const [existing, setExisting] = useState(product?.images || []);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.description.trim() || !f.category) return toast.error('Name, description and category are required');
    if (!(Number(f.price) > 0)) return toast.error('Price must be greater than 0');
    if (Number(f.stock) < 0 || Number(f.discountPercentage) < 0 || Number(f.discountPercentage) > 90) return toast.error('Check stock (≥0) and discount (0–90)');
    const fd = new FormData();
    ['name', 'description', 'price', 'discountPercentage', 'category', 'brand', 'stock', 'lowStockThreshold', 'featured', 'imageUrls'].forEach((k) => fd.append(k, f[k]));
    if (product) fd.append('existingImages', JSON.stringify(existing.map(({ url, publicId }) => ({ url, publicId }))));
    files.forEach((file) => fd.append('images', file));
    setBusy(true);
    try {
      if (product) await api.put(`/products/${product._id}`, fd); else await api.post('/products', fd);
      toast.success(product ? 'Product updated' : 'Product created');
      onSaved();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label">Name</label><input className="input" {...bind('name')} /></div>
        <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={3} className="input" {...bind('description')} /></div>
        <div><label className="label">Price (₹)</label><input type="number" min="1" className="input" {...bind('price')} /></div>
        <div><label className="label">Discount (%)</label><input type="number" min="0" max="90" className="input" {...bind('discountPercentage')} /></div>
        <div><label className="label">Category</label><select className="input" {...bind('category')}><option value="">Select…</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
        <div><label className="label">Brand</label><input className="input" {...bind('brand')} /></div>
        <div><label className="label">Stock</label><input type="number" min="0" className="input" {...bind('stock')} /></div>
        <div><label className="label">Low-stock alert at</label><input type="number" min="0" className="input" {...bind('lowStockThreshold')} /></div>
        <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /> Show in featured products</label>
        <div className="sm:col-span-2">
          <label className="label">Images</label>
          {existing.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{existing.map((im) => (
            <div key={im.url} className="relative"><img src={im.url} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" onClick={() => setExisting(existing.filter((x) => x.url !== im.url))} className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-0.5 text-white" aria-label="Remove image"><X className="h-3 w-3" /></button></div>
          ))}</div>}
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files].slice(0, 5))} className="input" />
          <p className="mt-1 text-xs text-slate-500">Upload up to 5 images (Cloudinary), or paste image URLs below.</p>
          <textarea rows={2} placeholder="https://… (one per line)" className="input mt-2" {...bind('imageUrls')} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className="btn-outline">Cancel</button><button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save product'}</button></div>
      </form>
    </Modal>
  );
}

export default function AdminProducts() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const { data, loading, error, reload } = useFetch('/products', { search, page, limit: 10 });
  const { data: cats } = useFetch('/categories');

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await api.delete(`/products/${p._id}`); toast.success('Product deleted'); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Products</h1>
        <button onClick={() => setEditing('new')} className="btn-primary"><Plus className="h-4 w-4" />Add product</button>
      </div>
      <div className="relative max-w-sm"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-10" placeholder="Search products" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th className="pr-4 text-right">Actions</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="p-8 text-center text-slate-400">Loading…</td></tr>}
              {data?.products.map((p) => (
                <tr key={p._id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={p.images[0]?.url} alt="" className="h-11 w-11 rounded-lg object-cover" /><span className="line-clamp-1 max-w-[240px] font-semibold">{p.name}</span></div></td>
                  <td>{p.category?.name}</td>
                  <td>{money(p.finalPrice)} {p.discountPercentage > 0 && <span className="text-xs text-slate-400 line-through">{money(p.price)}</span>}</td>
                  <td><span className={`badge ${p.stock === 0 ? 'bg-red-100 text-red-700' : p.stock <= p.lowStockThreshold ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>{p.stock}</span></td>
                  <td className="pr-4 text-right"><button onClick={() => setEditing(p)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => del(p)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
              {!loading && !data?.products.length && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {data?.pages > 1 && <div className="flex items-center justify-center gap-3"><button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><span className="text-sm font-semibold">{page} / {data.pages}</span><button className="btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
      {editing && <ProductForm product={editing === 'new' ? null : editing} categories={cats || []} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </div>
  );
}
