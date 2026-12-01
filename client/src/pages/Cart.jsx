import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { money } from '../utils/format';

export default function Cart() {
  const { items, loading, subtotal, updateQty, removeItem } = useCart();
  const nav = useNavigate();
  if (loading) return <Spinner full />;
  if (!items.length) return <EmptyState icon={ShoppingCart} title="Your cart is empty" text="Add a few things you like and they'll show up here." actionLabel="Start shopping" to="/products" />;
  const shipping = subtotal >= 999 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05);

  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold">Shopping cart</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {items.map(({ product: p, quantity }) => (
            <div key={p._id} className="card flex gap-4 p-4">
              <Link to={`/products/${p._id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"><img src={p.images[0]?.url} alt={p.name} className="h-full w-full object-cover" /></Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-2">
                  <Link to={`/products/${p._id}`} className="font-semibold hover:text-brand-600">{p.name}</Link>
                  <button onClick={() => removeItem(p._id)} className="text-slate-400 hover:text-red-600" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button className="p-2 disabled:opacity-40" disabled={quantity <= 1} onClick={() => updateQty(p._id, quantity - 1)} aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                    <button className="p-2 disabled:opacity-40" disabled={quantity >= p.stock} onClick={() => updateQty(p._id, quantity + 1)} aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="text-right"><p className="font-extrabold">{money(p.finalPrice * quantity)}</p><p className="text-xs text-slate-400">{money(p.finalPrice)} each</p></div>
                </div>
                {quantity >= p.stock && <p className="text-xs text-amber-600">Maximum available quantity</p>}
              </div>
            </div>
          ))}
        </div>
        <aside className="card h-fit space-y-3 p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="flex justify-between text-sm"><span>GST (5%)</span><span>{money(tax)}</span></div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold"><span>Total</span><span>{money(subtotal + shipping + tax)}</span></div>
          <button onClick={() => nav('/checkout')} className="btn-primary w-full py-3">Proceed to checkout</button>
          <Link to="/products" className="block text-center text-sm font-semibold text-brand-600">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
