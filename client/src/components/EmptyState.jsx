import { Link } from 'react-router-dom';
export default function EmptyState({ icon: Icon, title, text, actionLabel, to, onAction }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      {Icon && <div className="mb-4 rounded-full bg-brand-50 p-4"><Icon className="h-8 w-8 text-brand-600" /></div>}
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {actionLabel && (to ? <Link to={to} className="btn-primary mt-5">{actionLabel}</Link> : <button onClick={onAction} className="btn-primary mt-5">{actionLabel}</button>)}
    </div>
  );
}

export const ErrorState = ({ message, onRetry }) => (
  <div className="card flex flex-col items-center px-6 py-12 text-center">
    <h3 className="text-lg font-bold text-red-600">We couldn't load this</h3>
    <p className="mt-1 text-sm text-slate-500">{message}</p>
    {onRetry && <button onClick={onRetry} className="btn-outline mt-4">Try again</button>}
  </div>
);
