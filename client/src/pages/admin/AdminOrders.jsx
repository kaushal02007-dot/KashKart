import { useState } from 'react';
import { Eye } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import { ErrorState } from '../../components/EmptyState';
import { dateFmt, money, shortId, STATUS_STYLES } from '../../utils/format';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [view, setView] = useState(null);
  const { data, loading, error, reload } = useFetch('/orders', { status, page, limit: 10 });

  const update = async (o, next) => {
    if (next === 'Cancelled' && !window.confirm('Cancel this order? Stock will be restored.')) return;
    try { await api.put(`/orders/${o._id}/status`, { status: next }); toast.success(`Order marked ${next}`); setView(null); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  const closed = (o) => ['Delivered', 'Cancelled'].includes(o.status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Orders</h1>
        <select className="input w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th className="pr-4 text-right">View</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading…</td></tr>}
            {data?.orders.map((o) => (
              <tr key={o._id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-semibold">#{shortId(o._id)}</td><td>{o.user?.name || '—'}</td><td>{dateFmt(o.createdAt)}</td><td>{money(o.totalPrice)}</td><td>{o.paymentMethod} · {o.paymentStatus}</td>
                <td>{closed(o) ? <span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span> : (
                  <select className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold" value={o.status} onChange={(e) => update(o, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>)}</td>
                <td className="pr-4 text-right"><button onClick={() => setView(o)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="View order"><Eye className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {!loading && !data?.orders.length && <tr><td colSpan={7} className="p-8 text-center text-slate-500">No orders found.</td></tr>}
          </tbody>
        </table></div>
      )}
      {data?.pages > 1 && <div className="flex items-center justify-center gap-3"><button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><span className="text-sm font-semibold">{page} / {data.pages}</span><button className="btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div>}

      {view && (
        <Modal title={`Order #${shortId(view._id)}`} onClose={() => setView(null)} wide>
          <div className="space-y-4 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><p className="font-bold">Customer</p><p>{view.user?.name}<br />{view.user?.email}</p></div>
              <div><p className="font-bold">Ship to</p><p>{view.shippingAddress.fullName}, {view.shippingAddress.street}, {view.shippingAddress.city}, {view.shippingAddress.state} - {view.shippingAddress.pincode}<br />Phone: {view.shippingAddress.phone}</p></div>
            </div>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">{view.items.map((i, k) => (
              <div key={k} className="flex items-center gap-3 p-3"><img src={i.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="flex-1">{i.name} × {i.quantity}</span><span className="font-semibold">{money(i.price * i.quantity)}</span></div>
            ))}</div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><span className={`badge ${STATUS_STYLES[view.status]}`}>{view.status}</span><p className="mt-1 font-extrabold">Total {money(view.totalPrice)}</p></div>
              {!closed(view) && <div className="flex flex-wrap gap-2">
                {STATUSES.filter((s) => s !== 'Cancelled' && STATUSES.indexOf(s) > STATUSES.indexOf(view.status)).map((s) => <button key={s} onClick={() => update(view, s)} className="btn-outline">Mark {s}</button>)}
                <button onClick={() => update(view, 'Cancelled')} className="btn-danger">Cancel order</button>
              </div>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
