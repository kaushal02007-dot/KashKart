import { Link } from 'react-router-dom';
import { AlertTriangle, IndianRupee, Package, ShoppingBag, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useFetch from '../../hooks/useFetch';
import { ErrorState } from '../../components/EmptyState';
import { Skeleton } from '../../components/Skeleton';
import { dateFmt, money, shortId, STATUS_STYLES } from '../../utils/format';

const COLORS = { Pending: '#f59e0b', Processing: '#3b82f6', Shipped: '#6366f1', Delivered: '#10b981', Cancelled: '#ef4444' };

export default function Dashboard() {
  const { data: d, loading, error, reload } = useFetch('/admin/dashboard');
  const { data: an } = useFetch('/admin/analytics');
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}</div>;

  const stats = [
    ['Total revenue', money(d.totalRevenue), IndianRupee, 'bg-emerald-100 text-emerald-700'],
    ['Total orders', d.totalOrders, ShoppingBag, 'bg-blue-100 text-blue-700'],
    ['Products', d.totalProducts, Package, 'bg-amber-100 text-amber-700'],
    ['Customers', d.totalCustomers, Users, 'bg-indigo-100 text-indigo-700'],
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Dashboard overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([l, v, I, c]) => (
        <div key={l} className="card flex items-center gap-4 p-5"><div className={`rounded-xl p-3 ${c}`}><I className="h-6 w-6" /></div><div><p className="text-sm text-slate-500">{l}</p><p className="text-2xl font-extrabold">{v}</p></div></div>
      ))}</div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Monthly sales (last 12 months)</h2>
          <div className="h-72">{an && (
            <ResponsiveContainer><BarChart data={an.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} /><Tooltip formatter={(v) => money(v)} /><Bar dataKey="revenue" name="Revenue" fill="#0f766e" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          )}</div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 font-bold">Orders by status</h2>
          <div className="h-72">{d.statusCounts.length ? (
            <ResponsiveContainer><PieChart><Pie data={d.statusCounts} dataKey="count" nameKey="status" innerRadius={50} outerRadius={85}>{d.statusCounts.map((s) => <Cell key={s.status} fill={COLORS[s.status]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>
          ) : <p className="pt-24 text-center text-sm text-slate-500">No orders yet</p>}</div>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="mb-4 font-bold">Orders per month</h2>
        <div className="h-60">{an && <ResponsiveContainer><LineChart data={an.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Line type="monotone" dataKey="orders" name="Orders" stroke="#f59e0b" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer>}</div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between p-5 pb-3"><h2 className="font-bold">Recent orders</h2><Link to="/admin/orders" className="text-sm font-semibold text-brand-600">View all</Link></div>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-2">Order</th><th>Customer</th><th>Date</th><th>Total</th><th className="pr-5">Status</th></tr></thead>
            <tbody>{d.recentOrders.map((o) => (
              <tr key={o._id} className="border-t border-slate-100"><td className="px-5 py-3 font-semibold">#{shortId(o._id)}</td><td>{o.user?.name || '—'}</td><td>{dateFmt(o.createdAt)}</td><td>{money(o.totalPrice)}</td><td className="pr-5"><span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span></td></tr>
            ))}</tbody>
          </table>{!d.recentOrders.length && <p className="p-6 text-center text-sm text-slate-500">No orders yet.</p>}</div>
        </section>
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-red-500" />Low stock</h2><Link to="/admin/inventory" className="text-sm font-semibold text-brand-600">Manage</Link></div>
          {!d.lowStock.length ? <p className="text-sm text-slate-500">All products are well stocked.</p> : (
            <ul className="space-y-3">{d.lowStock.slice(0, 6).map((p) => (
              <li key={p._id} className="flex items-center gap-3"><img src={p.images[0]?.url} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="line-clamp-1 flex-1 text-sm">{p.name}</span><span className={`badge ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{p.stock} left</span></li>
            ))}</ul>
          )}
        </section>
      </div>
    </div>
  );
}
