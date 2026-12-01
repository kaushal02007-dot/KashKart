import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';
import { emailOk } from '../utils/format';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!emailOk(f.email)) er.email = 'Enter a valid email address';
    if (f.password.length < 6) er.password = 'Use at least 6 characters';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await register(f.name.trim(), f.email, f.password);
      toast.success('Account created. Welcome to KashKart!');
      nav('/');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const Field = ({ k, label, type = 'text', ac }) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} type={type} autoComplete={ac} className="input" {...bind(k)} />{errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>}</div>
  );

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={submit} noValidate className="card space-y-4 p-7">
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        {Field({ k: 'name', label: 'Full name', ac: 'name' })}
        {Field({ k: 'email', label: 'Email', type: 'email', ac: 'email' })}
        {Field({ k: 'password', label: 'Password', type: 'password', ac: 'new-password' })}
        {Field({ k: 'confirm', label: 'Confirm password', type: 'password', ac: 'new-password' })}
        <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Creating account…' : 'Sign up'}</button>
        <p className="text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand-600">Log in</Link></p>
      </form>
    </div>
  );
}
