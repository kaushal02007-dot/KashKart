import { Star } from 'lucide-react';
export default function Rating({ value = 0, count, size = 'h-4 w-4' }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-saffron-500 text-saffron-500' : 'text-slate-300'}`} />
      ))}
      {count !== undefined && <span className="ml-1 text-xs text-slate-500">({count})</span>}
    </div>
  );
}
