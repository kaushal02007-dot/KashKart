import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return setItems([]);
    setLoading(true);
    api.get('/cart').then((r) => setItems(r.data.items)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  // Runs a cart API call, syncs state and reports errors
  const run = useCallback(async (fn, okMsg) => {
    try {
      const { data } = await fn();
      setItems(data.items);
      if (okMsg) toast.success(okMsg);
      return true;
    } catch (e) {
      toast.error(errMsg(e));
      return false;
    }
  }, [toast]);

  const addToCart = (productId, quantity = 1) => run(() => api.post('/cart', { productId, quantity }), 'Added to cart');
  const updateQty = (productId, quantity) => run(() => api.put(`/cart/${productId}`, { quantity }));
  const removeItem = (productId) => run(() => api.delete(`/cart/${productId}`), 'Removed from cart');
  const refresh = () => api.get('/cart').then((r) => setItems(r.data.items));

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.product.finalPrice * i.quantity, 0);

  return <CartCtx.Provider value={{ items, loading, count, subtotal, addToCart, updateQty, removeItem, refresh }}>{children}</CartCtx.Provider>;
}
