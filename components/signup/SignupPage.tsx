'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { signup, saveSession, safeNext } from '@/lib/auth';
import AuthLayout from './AuthLayout';
import PasswordInput from './PasswordInput';

export default function SignupPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // where to go once logged in: ?next= (set when an action like "Apply now" needed an account), else the homepage
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => setNext(safeNext(new URLSearchParams(window.location.search).get('next'))), []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');

    setLoading(true);
    try {
      saveSession(await signup({ username: form.username, email: form.email, password: form.password }));
      window.location.href = next ?? '/profile'; // signed up and logged in: go to the redirect target, else the profile
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      lead="Puzzles and coding, one step at a time."
      onSubmit={onSubmit}
      footer={<>Already have an account? <Link href={'/login' + (next ? '?next=' + encodeURIComponent(next) : '')} className="su-link">Log in</Link></>}
    >
      <label>Username
        <input value={form.username} onChange={set('username')} autoComplete="username" required />
      </label>
      <label>Email
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
      </label>
      <label>Password
        <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" placeholder="At least 8 characters" required />
      </label>
      <label>Confirm password
        <PasswordInput value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required />
      </label>
      {error && <p className="su-error" role="alert">{error}</p>}
      <button type="submit" className="su-submit" disabled={loading}>{loading ? 'Creating…' : 'Sign up'}</button>
    </AuthLayout>
  );
}
