import { json, preflight, publicUser, requireUser } from '@/lib/server/auth';

export const OPTIONS = preflight;

// GET /api/auth/me  (needs "Authorization: Bearer <token>")
export async function GET(req: Request) {
  try {
    const auth = await requireUser(req);
    if ('error' in auth) return auth.error;
    return json(req, { user: publicUser(auth.user) });
  } catch (error) {
    console.error('ME ERROR:', error);
    return json(req, { message: 'Server error' }, 500);
  }
}
