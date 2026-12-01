import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { errMsg } from '../services/api';
import { dateFmt } from '../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', ...Object.fromEntries(['street', 'city', 'state', 'pincode'].map((k) => [k, user.address?.[k] || ''])) });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return toast.error('Name cannot be empty');
    if (f.phone && !/^\d{10}$/.test(f.phone)) return toast.error('Phone must be 10 digits');
    if (f.pincode && !/^\d{6}$/.test(f.pincode)) return toast.error('Pincode must be 6 digits');
    setBusy(true);
    try {
      const { data } = await api.put('/auth/profile', { name: f.name, phone: f.phone, address: { street: f.street, city: f.city, state: f.state, pincode: f.pincode } });
      setUser(data.user); toast.success('Profile updated');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', pw);
      setPw({ currentPassword: '', newPassword: '' }); toast.success('Password changed');
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold">My profile</h1>
      <div className="card flex items-center gap-4 p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">{user.name[0].toUpperCase()}</span>
        <div><p className="font-bold">{user.name}</p><p className="text-sm text-slate-500">{user.email} · {user.role} · Member since {dateFmt(user.createdAt)}</p></div>
      </div>
      <form onSubmit={save} className="card space-y-4 p-5">
        <h2 className="font-bold">Personal details & address</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label><input className="input" {...bind('name')} /></div>
          <div><label className="label">Phone</label><input className="input" maxLength={10} {...bind('phone')} /></div>
          <div className="sm:col-span-2"><label className="label">Street address</label><input className="input" {...bind('street')} /></div>
          <div><label className="label">City</label><input className="input" {...bind('city')} /></div>
          <div><label className="label">State</label><input className="input" {...bind('state')} /></div>
          <div><label className="label">Pincode</label><input className="input" maxLength={6} {...bind('pincode')} /></div>
        </div>
        <button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
      <form onSubmit={changePw} className="card space-y-4 p-5">
        <h2 className="font-bold">Change password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="password" placeholder="Current password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          <input type="password" placeholder="New password (min 6)" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
        </div>
        <button className="btn-outline" disabled={!pw.currentPassword || pw.newPassword.length < 6}>Update password</button>
      </form>
    </div>
  );
}
