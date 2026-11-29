import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Alert } from '../components';
import { useAuth } from '../auth';

function AuthForm({ mode }) {
  const reg = mode === 'register', { login } = useAuth(), nav = useNavigate(), loc = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (reg && !f.name.trim()) return setErr('Enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email address.');
    if (f.password.length < 6) return setErr('Password must be at least 6 characters.');
    setBusy(true);
    try { const { data } = await api.post(reg ? '/auth/register' : '/auth/login', f); login(data); nav(loc.state?.from || '/dashboard', { replace: true }); }
    catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{reg ? 'Create your account' : 'Welcome back'}</h2>
      <Alert>{err}</Alert>
      {reg && <><label htmlFor="n">Name</label><input id="n" value={f.name} onChange={set('name')} autoComplete="name" /></>}
      <label htmlFor="e">Email</label><input id="e" type="email" value={f.email} onChange={set('email')} autoComplete="email" />
      <label htmlFor="p">Password</label><input id="p" type="password" value={f.password} onChange={set('password')} autoComplete={reg ? 'new-password' : 'current-password'} />
      <button className="btn" style={{ width: '100%', marginTop: 20 }} disabled={busy}>{busy ? 'Please wait…' : reg ? 'Sign up' : 'Log in'}</button>
      <p className="small" style={{ marginTop: 14 }}>{reg ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}</p>
    </form>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
