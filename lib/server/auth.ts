import 'server-only';
import jwt from 'jsonwebtoken';
import { connectDb } from './db';
import User, { type UserDoc } from './user.model';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set (see .env.example)');
  return secret;
}

export const signToken = (user: Pick<UserDoc, '_id'>) =>
  jwt.sign({ id: String(user._id) }, jwtSecret(), {
    expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as jwt.SignOptions['expiresIn'],
  });

export const publicUser = (user: Pick<UserDoc, '_id' | 'username' | 'email' | 'phone' | 'linkedin' | 'photo' | 'activeDays'>) => ({
  id: String(user._id),
  username: user.username,
  email: user.email,
  phone: user.phone ?? '',
  linkedin: user.linkedin ?? '',
  photo: user.photo ?? '',
  activeDays: [...(user.activeDays ?? [])],
});

/* ---------------------------------------------------------------- CORS
   The site calls its own /api/auth on the same origin, which needs no CORS. Other origins are let in only when
   listed: by default the local dev site, so a collaborator without the database password can run the site locally
   against the deployed API (.env.development). AUTH_ALLOWED_ORIGINS (comma-separated) replaces that list. */
const allowedOrigins = () =>
  (process.env.AUTH_ALLOWED_ORIGINS ?? 'http://localhost:3000,http://localhost:3001')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  if (!origin || !allowedOrigins().includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

export const json = (req: Request, body: unknown, status = 200) =>
  Response.json(body, { status, headers: corsHeaders(req) });

// the browser's CORS preflight
export const preflight = (req: Request) => new Response(null, { status: 204, headers: corsHeaders(req) });

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? body : {};
  } catch {
    return {};
  }
}

/** The signed-in user from "Authorization: Bearer <token>", or an error response to return. */
export async function requireUser(req: Request): Promise<{ user: UserDoc } | { error: Response }> {
  const [scheme, token] = (req.headers.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) return { error: json(req, { message: 'Not authenticated' }, 401) };

  let id: string;
  try {
    id = (jwt.verify(token, jwtSecret()) as { id: string }).id;
  } catch (err) {
    const expired = err instanceof Error && err.name === 'TokenExpiredError';
    return { error: json(req, { message: expired ? 'Token expired' : 'Invalid token' }, 401) };
  }

  await connectDb();
  const user = await User.findById(id);
  if (!user) return { error: json(req, { message: 'User no longer exists' }, 401) };
  return { user };
}
