import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import EmptyState, { ErrorState } from '../components/EmptyState';
import { Skeleton } from '../components/Skeleton';
import { dateFmt, money, shortId, STATUS_STYLES } from '../utils/format';

export default function MyOrders() {
  const { data, loading, error, reload } = useFetch('/orders/my-orders');
  if (loading) return <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data.length) return <EmptyState icon={Package} title="No orders yet" text="When you place an order, you can track it here." actionLabel="Start shopping" to="/products" />;
  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold">My orders</h1>
      <div className="space-y-3">{data.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="card block p-4 transition hover:shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="font-bold">Order #{shortId(o._id)}</p><p className="text-xs text-slate-500">Placed on {dateFmt(o.createdAt)}</p></div>
            <span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span>
            <p className="font-extrabold">{money(o.totalPrice)}</p>
          </div>
          <div className="mt-3 flex gap-2">{o.items.slice(0, 5).map((i, k) => <img key={k} src={i.image} alt={i.name} className="h-12 w-12 rounded-lg object-cover" />)}{o.items.length > 5 && <span className="self-center text-xs text-slate-500">+{o.items.length - 5} more</span>}</div>
        </Link>
      ))}</div>
    </div>
  );
}
