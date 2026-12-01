import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, ShoppingCart, Zap } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import api, { errMsg } from '../services/api';
import Rating from '../components/Rating';
import { Skeleton } from '../components/Skeleton';
import { ErrorState } from '../components/EmptyState';
import { money, dateFmt } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

function Reviews({ product, onChange }) {
  const { user } = useAuth();
  const toast = useToast();
  const { data: reviews, reload } = useFetch(`/reviews/${product._id}`);
  const { data: elig, reload: reloadElig } = useFetch(user ? `/reviews/${product._id}/eligibility` : null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return toast.error('Please write a short review');
    setBusy(true);
    try {
      await api.post('/reviews', { productId: product._id, rating, comment });
      toast.success('Thanks for your review!');
      setComment('');
      reload(); reloadElig(); onChange();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-extrabold">Customer reviews</h2>
      {elig?.canReview && (
        <form onSubmit={submit} className="card mb-5 space-y-3 p-5">
          <p className="font-bold">Rate this product</p>
          <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className={`text-2xl ${n <= rating ? 'text-saffron-500' : 'text-slate-300'}`}>★</button>
          ))}</div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={600} rows={3} placeholder="Share what you liked or didn't like" className="input" />
          <button disabled={busy} className="btn-primary">{busy ? 'Submitting…' : 'Submit review'}</button>
        </form>
      )}
      {elig?.reason === 'reviewed' && <p className="mb-4 text-sm text-slate-500">You've already reviewed this product.</p>}
      {user && elig?.reason === 'not_purchased' && <p className="mb-4 text-sm text-slate-500">Only customers with a delivered order can review this product.</p>}
      {!reviews?.length ? <p className="text-sm text-slate-500">No reviews yet.</p> : (
        <div className="space-y-3">{reviews.map((r) => (
          <div key={r._id} className="card p-4">
            <div className="flex items-center justify-between"><span className="font-semibold">{r.user?.name || 'Customer'}</span><span className="text-xs text-slate-400">{dateFmt(r.createdAt)}</span></div>
            <Rating value={r.rating} />
            <p className="mt-1.5 text-sm text-slate-600">{r.comment}</p>
          </div>
        ))}</div>
      )}
    </section>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { data: p, loading, error, reload } = useFetch(`/products/${id}`);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const nav = useNavigate();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);

  if (loading) return <div className="grid gap-8 md:grid-cols-2"><Skeleton className="aspect-square" /><div className="space-y-4"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-5 w-1/3" /><Skeleton className="h-24" /><Skeleton className="h-12" /></div></div>;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const guard = (fn) => () => (user ? fn() : nav('/login', { state: { from: `/products/${id}` } }));
  const out = p.stock === 0;

  return (
    <div>
      <p className="mb-4 text-sm text-slate-500"><Link to="/products" className="hover:text-brand-600">Shop</Link> / {p.category?.name} / <span className="text-slate-800">{p.name}</span></p>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="card aspect-square overflow-hidden"><img src={p.images[img]?.url} alt={p.name} className="h-full w-full object-cover" /></div>
          <div className="mt-3 flex gap-2 overflow-x-auto">{p.images.map((im, i) => (
            <button key={i} onClick={() => setImg(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand-600' : 'border-transparent'}`}><img src={im.url} alt="" className="h-full w-full object-cover" /></button>
          ))}</div>
        </div>
        <div>
          {p.brand && <p className="text-sm font-semibold text-brand-600">{p.brand}</p>}
          <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">{p.name}</h1>
          <div className="mt-2 flex items-center gap-2"><Rating value={p.rating} /><span className="text-sm text-slate-500">{p.rating || 'No'} rating · {p.numReviews} review{p.numReviews !== 1 && 's'}</span></div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{money(p.finalPrice)}</span>
            {p.discountPercentage > 0 && (<><span className="text-slate-400 line-through">{money(p.price)}</span><span className="badge bg-emerald-100 text-emerald-700">{p.discountPercentage}% off</span></>)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Inclusive of discount. Shipping and GST calculated at checkout.</p>
          <p className="mt-5 leading-relaxed text-slate-600">{p.description}</p>
          <p className={`mt-4 font-bold ${out ? 'text-red-600' : p.stock <= p.lowStockThreshold ? 'text-amber-600' : 'text-emerald-600'}`}>
            {out ? 'Out of stock' : p.stock <= p.lowStockThreshold ? `Hurry, only ${p.stock} left!` : `In stock (${p.stock} available)`}
          </p>
          {!out && (
            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center rounded-xl border border-slate-300">
                <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button className="p-3" onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button disabled={out} onClick={guard(() => addToCart(p._id, qty))} className="btn-primary px-6 py-3"><ShoppingCart className="h-4 w-4" />Add to cart</button>
            <button disabled={out} onClick={guard(async () => { if (await addToCart(p._id, qty)) nav('/cart'); })} className="btn-accent px-6 py-3"><Zap className="h-4 w-4" />Buy now</button>
            <button onClick={guard(() => toggle(p._id))} className="btn-outline px-4 py-3" aria-label="Wishlist"><Heart className={`h-4 w-4 ${has(p._id) ? 'fill-red-500 text-red-500' : ''}`} />{has(p._id) ? 'Saved' : 'Wishlist'}</button>
          </div>
        </div>
      </div>
      <Reviews product={p} onChange={reload} />
    </div>
  );
}
