import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import Rating from './Rating';
import { money } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product: p }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const nav = useNavigate();
  const needLogin = () => nav('/login', { state: { from: '/products' } });
  const out = p.stock === 0;

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <Link to={`/products/${p._id}`} className="block aspect-square overflow-hidden bg-slate-100">
          <img src={p.images?.[0]?.url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        </Link>
        {p.discountPercentage > 0 && <span className="badge absolute left-3 top-3 bg-saffron-500 text-slate-900">{p.discountPercentage}% off</span>}
        <button
          onClick={() => (user ? toggle(p._id) : needLogin())}
          aria-label={has(p._id) ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow hover:scale-110 transition"
        >
          <Heart className={`h-4 w-4 ${has(p._id) ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {p.category?.name && <span className="text-xs font-medium text-brand-600">{p.category.name}</span>}
        <Link to={`/products/${p._id}`} className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold hover:text-brand-600">{p.name}</Link>
        <Rating value={p.rating} count={p.numReviews} size="h-3.5 w-3.5" />
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-extrabold">{money(p.finalPrice)}</span>
          {p.discountPercentage > 0 && <span className="text-xs text-slate-400 line-through">{money(p.price)}</span>}
        </div>
        <p className={`text-xs font-semibold ${out ? 'text-red-600' : p.stock <= p.lowStockThreshold ? 'text-amber-600' : 'text-emerald-600'}`}>
          {out ? 'Out of stock' : p.stock <= p.lowStockThreshold ? `Only ${p.stock} left` : 'In stock'}
        </p>
        <button disabled={out} onClick={() => (user ? addToCart(p._id) : needLogin())} className="btn-primary mt-auto w-full">
          <ShoppingCart className="h-4 w-4" /> Add to cart
        </button>
      </div>
    </div>
  );
}
