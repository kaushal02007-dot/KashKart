import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-extrabold text-white"><ShoppingBag className="h-5 w-5 text-saffron-400" /> KashKart</div>
          <p className="mt-3 text-sm text-slate-400">Everyday essentials and thoughtful finds, delivered to your door.</p>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Shop</h4>
          <ul className="space-y-2 text-sm"><li><Link to="/products" className="hover:text-white">All products</Link></li><li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li><li><Link to="/cart" className="hover:text-white">Cart</Link></li></ul>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Account</h4>
          <ul className="space-y-2 text-sm"><li><Link to="/profile" className="hover:text-white">My profile</Link></li><li><Link to="/orders" className="hover:text-white">My orders</Link></li><li><Link to="/login" className="hover:text-white">Log in</Link></li></ul>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Support</h4>
          <p className="text-sm text-slate-400">support@kashkart.com<br />Mon–Sat, 9am–6pm IST</p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} KashKart. Built as a MERN stack capstone project.</div>
    </footer>
  );
}
