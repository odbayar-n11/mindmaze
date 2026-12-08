'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { login, saveSession, safeNext } from '@/lib/auth';
import AuthLayout from '../signup/AuthLayout';
import PasswordInput from '../signup/PasswordInput';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // where to go once logged in: ?next= (set when an action like "Apply now" needed an account), else the profile
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => setNext(safeNext(new URLSearchParams(window.location.search).get('next'))), []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Email and password are required');
    setLoading(true);
    try {
      saveSession(await login(form));
      window.location.href = next ?? '/profile'; // logged in: go to the redirect target, else the profile
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back!"
      lead="Pick up your puzzles and coding where you left off."
      onSubmit={onSubmit}
      footer={<>No account yet? <Link href={'/signup' + (next ? '?next=' + encodeURIComponent(next) : '')} className="su-link">Sign up</Link></>}
    >
      <label>Email
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
      </label>
      <label>Password
        <PasswordInput value={form.password} onChange={set('password')} autoComplete="current-password" required />
      </label>
      {error && <p className="su-error" role="alert">{error}</p>}
      <button type="submit" className="su-submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
    </AuthLayout>
  );
}
