import { createContext, useContext, useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishCtx = createContext(null);
export const useWishlist = () => useContext(WishCtx);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return setProducts([]);
    setLoading(true);
    api.get('/wishlist').then((r) => setProducts(r.data.products)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const has = (id) => products.some((p) => p._id === id);
  const toggle = async (productId) => {
    try {
      const { data } = has(productId) ? await api.delete(`/wishlist/${productId}`) : await api.post('/wishlist', { productId });
      toast.success(has(productId) ? 'Removed from wishlist' : 'Saved to wishlist');
      setProducts(data.products);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return <WishCtx.Provider value={{ products, loading, has, toggle }}>{children}</WishCtx.Provider>;
}
