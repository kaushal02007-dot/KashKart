import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { money } from '../utils/format';

export default function Wishlist() {
  const { products, loading, toggle } = useWishlist();
  const { addToCart } = useCart();
  if (loading) return <Spinner full />;
  if (!products.length) return <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap the heart on any product to save it for later." actionLabel="Browse products" to="/products" />;
  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold">My wishlist ({products.length})</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <div key={p._id} className="card flex gap-4 p-4">
            <Link to={`/products/${p._id}`} className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100"><img src={p.images[0]?.url} alt={p.name} className="h-full w-full object-cover" /></Link>
            <div className="flex flex-1 flex-col">
              <Link to={`/products/${p._id}`} className="line-clamp-2 font-semibold hover:text-brand-600">{p.name}</Link>
              <p className="mt-1 text-lg font-extrabold">{money(p.finalPrice)}</p>
              <p className={`text-xs font-semibold ${p.stock ? 'text-emerald-600' : 'text-red-600'}`}>{p.stock ? 'In stock' : 'Out of stock'}</p>
              <div className="mt-auto flex gap-2 pt-2">
                <button disabled={!p.stock} onClick={() => addToCart(p._id)} className="btn-primary flex-1 px-3 py-2"><ShoppingCart className="h-4 w-4" />Add</button>
                <button onClick={() => toggle(p._id)} className="btn-outline px-3 py-2" aria-label="Remove from wishlist"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
