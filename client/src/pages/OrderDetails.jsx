import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Download } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import api, { errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ErrorState } from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { dateFmt, money, shortId, STATUS_STYLES } from '../utils/format';

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const toast = useToast();
  const { data: o, loading, error, reload } = useFetch(`/orders/${id}`);
  const [busy, setBusy] = useState(false);
  if (loading) return <Spinner full />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setBusy(true);
    try { await api.put(`/orders/${id}/status`, { status: 'Cancelled' }); toast.success('Order cancelled'); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const invoice = async () => {
    try {
      const res = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `KashKart-invoice-${shortId(o._id)}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast.error('Could not download invoice'); }
  };
  const step = STEPS.indexOf(o.status);
  const a = o.shippingAddress;

  return (
    <div>
      {state?.placed && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"><CheckCircle2 className="h-6 w-6" /><div><p className="font-bold">Thank you! Your order is confirmed.</p><p className="text-sm">We'll update the status below as it moves.</p></div></div>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><Link to="/orders" className="text-sm font-semibold text-brand-600">← All orders</Link><h1 className="text-2xl font-extrabold">Order #{shortId(o._id)}</h1><p className="text-sm text-slate-500">Placed on {dateFmt(o.createdAt)}</p></div>
        <div className="flex gap-2">
          <button onClick={invoice} className="btn-outline"><Download className="h-4 w-4" />Invoice</button>
          {['Pending', 'Processing'].includes(o.status) && <button disabled={busy} onClick={cancel} className="btn-danger">Cancel order</button>}
        </div>
      </div>

      <section className="card mb-5 p-5">
        <h2 className="mb-4 font-bold">Order status</h2>
        {o.status === 'Cancelled' ? <span className={`badge ${STATUS_STYLES.Cancelled}`}>Cancelled</span> : (
          <ol className="grid grid-cols-4 gap-2">{STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${i <= step ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i < step ? '✓' : i + 1}</div>
              <p className={`mt-1.5 text-xs font-semibold ${i <= step ? 'text-brand-700' : 'text-slate-400'}`}>{s}</p>
            </li>
          ))}</ol>
        )}
        <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">{o.statusHistory.map((h, i) => <li key={i}>{h.status} · {new Date(h.date).toLocaleString('en-IN')}</li>)}</ul>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <section className="card divide-y divide-slate-100">
          {o.items.map((i, k) => (
            <div key={k} className="flex items-center gap-4 p-4">
              <img src={i.image} alt={i.name} className="h-16 w-16 rounded-xl object-cover" />
              <div className="flex-1"><Link to={`/products/${i.product}`} className="font-semibold hover:text-brand-600">{i.name}</Link><p className="text-sm text-slate-500">{money(i.price)} × {i.quantity}</p></div>
              <p className="font-bold">{money(i.price * i.quantity)}</p>
            </div>
          ))}
          {o.status === 'Delivered' && <p className="p-4 text-sm text-slate-500">Delivered? Open a product above to leave a review.</p>}
        </section>
        <div className="space-y-5">
          <section className="card space-y-2 p-5 text-sm">
            <h2 className="font-bold">Shipping to</h2>
            <p>{a.fullName}<br />{a.street}<br />{a.city}, {a.state} - {a.pincode}<br />Phone: {a.phone}</p>
            <p className="pt-2 text-slate-500">Payment: {o.paymentMethod} · {o.paymentStatus}</p>
          </section>
          <section className="card space-y-2 p-5 text-sm">
            <div className="flex justify-between"><span>Items</span><span>{money(o.itemsPrice)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{o.shippingPrice ? money(o.shippingPrice) : 'Free'}</span></div>
            <div className="flex justify-between"><span>GST</span><span>{money(o.taxPrice)}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold"><span>Total</span><span>{money(o.totalPrice)}</span></div>
          </section>
        </div>
      </div>
    </div>
  );
}
