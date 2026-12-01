import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingCart, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const { products: wished } = useWishlist();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    nav(`/products${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ''}`);
    setOpen(false);
  };
  const doLogout = () => { logout(); setMenu(false); setOpen(false); nav('/'); };
  const linkCls = ({ isActive }) => `text-sm font-semibold hover:text-brand-600 ${isActive ? 'text-brand-600' : 'text-slate-600'}`;
  const Badge = ({ n }) => n > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-saffron-500 px-1 text-[11px] font-bold text-slate-900">{n}</span>;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-700">
          <span className="rounded-xl bg-brand-600 p-1.5 text-white"><ShoppingBag className="h-5 w-5" /></span> KashKart
        </Link>
        <nav className="ml-4 hidden items-center gap-6 lg:flex">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/products" className={linkCls}>Shop</NavLink>
        </nav>
        <form onSubmit={submit} className="relative mx-auto hidden max-w-xl flex-1 md:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products, brands and more" className="input rounded-full bg-slate-100 pl-10" aria-label="Search products" />
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link to="/wishlist" className="relative rounded-full p-2.5 hover:bg-slate-100" aria-label="Wishlist"><Heart className="h-5 w-5" /><Badge n={wished.length} /></Link>
          <Link to="/cart" className="relative rounded-full p-2.5 hover:bg-slate-100" aria-label="Cart"><ShoppingCart className="h-5 w-5" /><Badge n={count} /></Link>
          {user ? (
            <div className="relative hidden sm:block">
              <button onClick={() => setMenu(!menu)} className="ml-1 flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 hover:bg-slate-50">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{user.name[0].toUpperCase()}</span>
                <span className="max-w-[90px] truncate text-sm font-semibold">{user.name.split(' ')[0]}</span>
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-52 p-1.5" onClick={() => setMenu(false)}>
                  {isAdmin && <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"><LayoutDashboard className="h-4 w-4" />Admin dashboard</Link>}
                  <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><User className="h-4 w-4" />My profile</Link>
                  <Link to="/orders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Package className="h-4 w-4" />My orders</Link>
                  <button onClick={doLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Log out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-2 hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </div>
          )}
          <button className="rounded-full p-2.5 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 lg:hidden" onClick={(e) => e.target.closest('a') && setOpen(false)}>
          <form onSubmit={submit} className="relative mb-3 md:hidden">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="input rounded-full bg-slate-100 pl-10" />
          </form>
          <div className="flex flex-col gap-1 text-sm font-semibold">
            <Link to="/" className="rounded-lg px-3 py-2 hover:bg-slate-100">Home</Link>
            <Link to="/products" className="rounded-lg px-3 py-2 hover:bg-slate-100">Shop</Link>
            {user ? (
              <>
                {isAdmin && <Link to="/admin" className="rounded-lg px-3 py-2 text-brand-700 hover:bg-brand-50">Admin dashboard</Link>}
                <Link to="/orders" className="rounded-lg px-3 py-2 hover:bg-slate-100">My orders</Link>
                <Link to="/profile" className="rounded-lg px-3 py-2 hover:bg-slate-100">My profile</Link>
                <button onClick={doLogout} className="rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-lg px-3 py-2 hover:bg-slate-100">Log in</Link>
                <Link to="/register" className="rounded-lg px-3 py-2 hover:bg-slate-100">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
