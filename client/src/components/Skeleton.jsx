export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded-lg bg-slate-200 ${className}`} />;

export const ProductCardSkeleton = () => (
  <div className="card overflow-hidden">
    <Skeleton className="aspect-square rounded-none" />
    <div className="space-y-2 p-4">
      <Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/3" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-9 w-full" />
    </div>
  </div>
);

export const ProductGridSkeleton = ({ n = 8 }) => (
  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    {Array.from({ length: n }).map((_, i) => <ProductCardSkeleton key={i} />)}
  </div>
);
