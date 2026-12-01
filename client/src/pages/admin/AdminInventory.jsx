import { useState } from 'react';
import { AlertTriangle, Save } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState } from '../../components/EmptyState';

export default function AdminInventory() {
  const toast = useToast();
  const [lowOnly, setLowOnly] = useState(false);
  const { data, loading, error, reload } = useFetch('/products', { limit: 100, sort: 'newest' });
  const [edits, setEdits] = useState({});
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const products = (data?.products || []).filter((p) => !lowOnly || p.stock <= p.lowStockThreshold);
  const lowCount = (data?.products || []).filter((p) => p.stock <= p.lowStockThreshold).length;

  const save = async (p) => {
    const stock = Number(edits[p._id]);
    if (!Number.isInteger(stock) || stock < 0) return toast.error('Stock must be a whole number, 0 or more');
    try { await api.put(`/products/${p._id}`, { stock }); toast.success(`Stock updated for ${p.name}`); setEdits(({ [p._id]: _, ...rest }) => rest); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Inventory</h1>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Show low-stock only</label>
      </div>
      {lowCount > 0 && <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle className="h-5 w-5" /><b>{lowCount} product{lowCount > 1 && 's'}</b> at or below the low-stock threshold. Restock soon.</div>}
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">Product</th><th>Alert at</th><th>Sold</th><th>Status</th><th className="pr-4">Update quantity</th></tr></thead>
        <tbody>
          {loading && <tr><td colSpan={5} className="p-8 text-center text-slate-400">Loading…</td></tr>}
          {products.map((p) => {
            const low = p.stock <= p.lowStockThreshold;
            return (
              <tr key={p._id} className={`border-t border-slate-100 ${low ? 'bg-amber-50/50' : ''}`}>
                <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={p.images[0]?.url} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="line-clamp-1 max-w-[260px] font-semibold">{p.name}</span></div></td>
                <td>{p.lowStockThreshold}</td><td>{p.sold}</td>
                <td><span className={`badge ${p.stock === 0 ? 'bg-red-100 text-red-700' : low ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>{p.stock === 0 ? 'Out of stock' : low ? 'Low stock' : 'Healthy'}</span></td>
                <td className="pr-4"><div className="flex items-center gap-2"><input type="number" min="0" className="input w-24 py-1.5" value={edits[p._id] ?? p.stock} onChange={(e) => setEdits({ ...edits, [p._id]: e.target.value })} /><button onClick={() => save(p)} disabled={edits[p._id] === undefined || Number(edits[p._id]) === p.stock} className="btn-primary px-3 py-1.5"><Save className="h-4 w-4" />Save</button></div></td>
              </tr>
            );
          })}
          {!loading && !products.length && <tr><td colSpan={5} className="p-8 text-center text-slate-500">{lowOnly ? 'No low-stock products. Nice!' : 'No products yet.'}</td></tr>}
        </tbody>
      </table></div>
    </div>
  );
}
