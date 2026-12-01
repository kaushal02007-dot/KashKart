export default function Spinner({ full }) {
  const s = <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="progressbar" aria-label="Loading" />;
  return full ? <div className="flex min-h-[60vh] items-center justify-center">{s}</div> : s;
}
