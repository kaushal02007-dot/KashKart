import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { errMsg } from '../services/api';
import { money } from '../utils/format';
import Spinner from '../components/Spinner';

const PAY = [['COD', 'Cash on Delivery', Banknote, 'Pay when your order arrives'], ['UPI', 'UPI', Smartphone, 'Simulated payment for demo'], ['Card', 'Credit / Debit card', CreditCard, 'Simulated payment for demo']];

export default function Checkout() {
  const { user } = useAuth();
  const { items, loading, subtotal, refresh } = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const a = user.address || {};
  const [f, setF] = useState({ fullName: user.name, phone: user.phone || '', street: a.street || '', city: a.city || '', state: a.state || '', pincode: a.pincode || '' });
  const [pay, setPay] = useState('COD');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (loading) return <Spinner full />;
  if (!items.length) return <Navigate to="/cart" replace />;
  const shipping = subtotal >= 999 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05);

  const validate = () => {
    const er = {};
    ['fullName', 'street', 'city', 'state'].forEach((k) => !f[k].trim() && (er[k] = 'Required'));
    if (!/^\d{10}$/.test(f.phone)) er.phone = 'Enter a 10 digit phone number';
    if (!/^\d{6}$/.test(f.pincode)) er.pincode = 'Enter a 6 digit pincode';
    setErrors(er);
    return !Object.keys(er).length;
  };
  const place = async (e) => {
    e.preventDefault();
    if (!validate()) return toast.error('Please fix the highlighted fields');
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { shippingAddress: f, paymentMethod: pay });
      await refresh();
      toast.success('Order placed successfully!');
      nav(`/orders/${data._id}`, { replace: true, state: { placed: true } });
    } catch (err) { toast.error(errMsg(err)); refresh(); } finally { setBusy(false); }
  };
  const field = (k, label, props = {}) => (
    <div className={props.span ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} className={`input ${errors[k] ? 'border-red-400' : ''}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} inputMode={props.numeric ? 'numeric' : undefined} maxLength={props.max} />
      {errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={place} noValidate>
      <h1 className="mb-5 text-2xl font-extrabold">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-bold">Shipping details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field('fullName', 'Full name', { span: true })}{field('phone', 'Phone', { numeric: true, max: 10 })}{field('pincode', 'Pincode', { numeric: true, max: 6 })}
              {field('street', 'Address', { span: true })}{field('city', 'City')}{field('state', 'State')}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-bold">Payment method</h2>
            <div className="space-y-2">{PAY.map(([v, l, I, d]) => (
              <label key={v} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 ${pay === v ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
                <input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} /><I className="h-5 w-5 text-brand-600" />
                <div><p className="text-sm font-bold">{l}</p><p className="text-xs text-slate-500">{d}</p></div>
              </label>
            ))}</div>
          </section>
        </div>
        <aside className="card h-fit space-y-3 p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="max-h-56 space-y-2 overflow-y-auto">{items.map(({ product: p, quantity }) => (
            <div key={p._id} className="flex items-center gap-3 text-sm"><img src={p.images[0]?.url} alt="" className="h-12 w-12 rounded-lg object-cover" /><span className="line-clamp-1 flex-1">{p.name} × {quantity}</span><span className="font-semibold">{money(p.finalPrice * quantity)}</span></div>
          ))}</div>
          <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
            <div className="flex justify-between"><span>GST (5%)</span><span>{money(tax)}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold"><span>Total</span><span>{money(subtotal + shipping + tax)}</span></div>
          </div>
          <button disabled={busy} className="btn-accent w-full py-3">{busy ? 'Placing order…' : 'Place order'}</button>
          <p className="text-center text-xs text-slate-400">Final amount is verified by our server.</p>
        </aside>
      </div>
    </form>
  );
}
