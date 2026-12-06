// Login and signup are served by this app (app/api/auth). Leave NEXT_PUBLIC_API_URL empty to use the site's own
// /api/auth; set it to a deployed site (e.g. https://mindmaze-rho.vercel.app) to use that site's API instead,
// which is what .env.development does for anyone without the database password.
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

export type AuthUser = { id: string; username: string; email: string };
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
