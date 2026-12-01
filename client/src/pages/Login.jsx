import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';
import { emailOk } from '../utils/format';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!emailOk(f.email)) er.email = 'Enter a valid email address';
    if (!f.password) er.password = 'Password is required';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      nav(u.role === 'admin' ? '/admin' : loc.state?.from || '/', { replace: true });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={submit} noValidate className="card space-y-4 p-7">
        <h1 className="text-2xl font-extrabold">Log in to KashKart</h1>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />{errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}</div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />{errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}</div>
        <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="text-center text-sm text-slate-500">New to KashKart? <Link to="/register" className="font-semibold text-brand-600">Create an account</Link></p>
      </form>
    </div>
  );
}
