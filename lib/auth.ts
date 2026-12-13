// Login and signup are served by this app (app/api/auth). Leave NEXT_PUBLIC_API_URL empty to use the site's own
// /api/auth; set it to a deployed site (e.g. https://mindmaze-rho.vercel.app) to use that site's API instead,
// which is what .env.development does for anyone without the database password.
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

export type AuthUser = { id: string; username: string; email: string; phone?: string; linkedin?: string; photo?: string; activeDays?: string[] };
export type AuthResponse = { message: string; token: string; user: AuthUser };

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again in a moment.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data as T;
}

export const signup = (input: { username: string; email: string; password: string }) =>
  post<AuthResponse>('/api/auth/signup', input);

export const login = (input: { email: string; password: string }) =>
  post<AuthResponse>('/api/auth/login', input);

export const getToken = (): string | null => {
  try {
    return localStorage.getItem('mm_token');
  } catch {
    return null;
  }
};

async function authed<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  if (!token) throw new Error('Please log in again.');
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again in a moment.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path === '/api/auth/me') throw new Error('SESSION_EXPIRED');
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data as T;
}

export const getMe = () => authed<{ user: AuthUser }>('/api/auth/me');

export const updateProfile = (input: {
  username: string;
  email: string;
  phone: string;
  linkedin: string;
  currentPassword: string;
}) =>
  authed<{ user: AuthUser }>('/api/auth/profile', { method: 'POST', body: JSON.stringify(input) });

export const updatePhoto = (photo: string) =>
  authed<{ user: AuthUser }>('/api/auth/photo', { method: 'POST', body: JSON.stringify({ photo }) });

/** 'YYYY-MM-DD' in the visitor's own time zone. */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Call when someone plays (hologram puzzle; riddles later): marks today on their profile's day streak. */
export const recordPlay = () => {
  if (!getToken()) return;
  void authed('/api/auth/activity', { method: 'POST', body: JSON.stringify({ day: dayKey(new Date()) }) }).catch(() => {});
};

export const changePassword = (input: { currentPassword: string; newPassword: string }) =>
  authed<{ message: string }>('/api/auth/change-password', { method: 'POST', body: JSON.stringify(input) });

export const saveSession = (r: AuthResponse) => {
  try {
    localStorage.setItem('mm_token', r.token);
    localStorage.setItem('mm_user', JSON.stringify(r.user));
  } catch {}
};

export const isLoggedIn = (): boolean => {
  try {
    return !!localStorage.getItem('mm_token');
  } catch {
    return false;
  }
};

export const clearSession = () => {
  try {
    localStorage.removeItem('mm_token');
    localStorage.removeItem('mm_user');
  } catch {}
};

/** A same-site path to return to after logging in, or null if `next` is missing or points off the site. */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return null;
  return next;
}

/** Actions that need an account; each has its own line in the "log in first" alert (components/auth/LoginPrompt.tsx). */
export type GatedAction = 'apply' | 'message' | 'workshop' | 'chapter' | 'partner';
export type LoginPromptDetail = { action: GatedAction; next: string };
export const LOGIN_PROMPT_EVENT = 'mm:login-prompt';

/**
 * For actions that need an account (apply, send a message, request a workshop…). Logged in: returns true and
 * the action goes ahead. Logged out: shows the "log in first" alert, whose Log in button opens /login and
 * comes back to `next` (default: this page) afterwards, and returns false.
 */
export function requireLogin(action: GatedAction, next?: string): boolean {
  if (isLoggedIn()) return true;
  const back = next ?? window.location.pathname + window.location.search + window.location.hash;
  window.dispatchEvent(new CustomEvent<LoginPromptDetail>(LOGIN_PROMPT_EVENT, { detail: { action, next: back } }));
  return false;
}
