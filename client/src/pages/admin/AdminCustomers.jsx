import { useState } from 'react';
import { History } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import { ErrorState } from '../../components/EmptyState';
import { dateFmt, money, shortId, STATUS_STYLES } from '../../utils/format';

function History_({ customer, onClose }) {
  const { data, loading } = useFetch(`/admin/customers/${customer._id}/orders`);
  return (
    <Modal title={`${customer.name}: order history`} onClose={onClose} wide>
      {loading ? <p className="text-sm text-slate-400">Loading…</p> : !data.length ? <p className="text-sm text-slate-500">This customer hasn't placed any orders.</p> : (
        <div className="divide-y divide-slate-100">{data.map((o) => (
          <div key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="font-semibold">#{shortId(o._id)}</span><span>{dateFmt(o.createdAt)}</span><span>{o.items.length} item(s)</span><span className="font-bold">{money(o.totalPrice)}</span><span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span></div>
        ))}</div>
      )}
    </Modal>
  );
}

export default function AdminCustomers() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/admin/customers');
  const [sel, setSel] = useState(null);
  const toggle = async (c) => {
    try { await api.put(`/admin/customers/${c._id}`, { isActive: !c.isActive }); toast.success(c.isActive ? 'Account deactivated' : 'Account activated'); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Customers</h1>
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">Customer</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr></thead>
        <tbody>
          {loading && <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading…</td></tr>}
          {data?.map((c) => (
            <tr key={c._id} className="border-t border-slate-100">
              <td className="px-4 py-3"><p className="font-semibold">{c.name}</p><p className="text-xs text-slate-500">{c.email}</p></td><td>{c.phone || '—'}</td><td>{dateFmt(c.createdAt)}</td><td>{c.orderCount}</td><td>{money(c.totalSpent)}</td>
              <td><span className={`badge ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{c.isActive ? 'Active' : 'Deactivated'}</span></td>
              <td className="pr-4 text-right"><button onClick={() => setSel(c)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Order history"><History className="h-4 w-4" /></button><button onClick={() => toggle(c)} className={`btn-outline ml-1 px-3 py-1.5 text-xs ${c.isActive ? 'text-red-600' : 'text-emerald-700'}`}>{c.isActive ? 'Deactivate' : 'Activate'}</button></td>
            </tr>
          ))}
          {!loading && !data?.length && <tr><td colSpan={7} className="p-8 text-center text-slate-500">No customers have registered yet.</td></tr>}
        </tbody>
      </table></div>
      {sel && <History_ customer={sel} onClose={() => setSel(null)} />}
    </div>
  );
}
