export const money = (n = 0) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
export const dateFmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const shortId = (id = '') => id.slice(-8).toUpperCase();
export const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800', Processing: 'bg-blue-100 text-blue-800', Shipped: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800', Cancelled: 'bg-red-100 text-red-700',
};
export const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e);
