'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { signup, saveSession } from '@/lib/auth';
import AuthLayout from './AuthLayout';

export default function SignupPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
      window.location.href = '/'; // signed up and logged in: go to the site
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Join MindMaze"
      title="Create your account"
      lead="Puzzles and coding, one step at a time."
      onSubmit={onSubmit}
      footer={<>Already have an account? <Link href="/login" className="su-link">Log in</Link></>}
    >
      <label>Username
        <input value={form.username} onChange={set('username')} autoComplete="username" required />
      </label>
      <label>Email
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
      </label>
      <label>Password
        <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" placeholder="At least 8 characters" required />
      </label>
      <label>Confirm password
        <input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required />
      </label>
      {error && <p className="su-error" role="alert">{error}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Sign up'}</button>
    </AuthLayout>
  );
}
