'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { login, saveSession } from '@/lib/auth';
import AuthLayout from '../signup/AuthLayout';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Email and password are required');
    setLoading(true);
    try {
      saveSession(await login(form));
      window.location.href = '/'; // logged in: go to the site
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Log in to MindMaze"
      lead="Pick up your puzzles and coding where you left off."
      onSubmit={onSubmit}
      footer={<>No account yet? <Link href="/signup" className="su-link">Sign up</Link></>}
    >
      <label>Email
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
      </label>
      <label>Password
        <input type="password" value={form.password} onChange={set('password')} autoComplete="current-password" required />
      </label>
      {error && <p className="su-error" role="alert">{error}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
    </AuthLayout>
  );
}
