import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorState } from '../../components/EmptyState';

export default function AdminCategories() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/categories');
  const empty = { name: '', description: '', image: '' };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return toast.error('Category name is required');
    try {
      if (editId) await api.put(`/categories/${editId}`, f); else await api.post('/categories', f);
      toast.success(editId ? 'Category updated' : 'Category added');
      setF(empty); setEditId(null); reload();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const del = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c._id}`); toast.success('Category deleted'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Categories</h1>
      <form onSubmit={save} className="card grid gap-3 p-5 md:grid-cols-[1fr_1.5fr_1.5fr_auto]">
        <input className="input" placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="input" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <input className="input" placeholder="Image URL (optional)" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} />
        <div className="flex gap-2"><button className="btn-primary">{editId ? 'Update' : 'Add'}</button>{editId && <button type="button" className="btn-outline" onClick={() => { setEditId(null); setF(empty); }}>Cancel</button>}</div>
      </form>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">Name</th><th>Description</th><th>Products</th><th className="pr-4 text-right">Actions</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="p-8 text-center text-slate-400">Loading…</td></tr>}
            {data?.map((c) => (
              <tr key={c._id} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold">{c.name}</td><td className="text-slate-500">{c.description}</td><td>{c.productCount}</td>
                <td className="pr-4 text-right"><button onClick={() => { setEditId(c._id); setF({ name: c.name, description: c.description || '', image: c.image || '' }); window.scrollTo(0, 0); }} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => del(c)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></td></tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
