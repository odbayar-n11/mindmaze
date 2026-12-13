import User from '@/lib/server/user.model';
import { json, preflight, publicUser, readBody, requireUser } from '@/lib/server/auth';

export const OPTIONS = preflight;

// only an inline raster image (no SVG, no outside addresses)
const PHOTO_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

// POST /api/auth/photo  (needs "Authorization: Bearer <token>"). An empty value removes the photo.
export async function POST(req: Request) {
  try {
    const auth = await requireUser(req);
    if ('error' in auth) return auth.error;

    const { photo } = await readBody(req);
    if (typeof photo !== 'string' || (photo && (photo.length > 200_000 || !PHOTO_RE.test(photo)))) {
      return json(req, { message: 'Invalid or too large picture' }, 400);
    }

    const user = await User.findByIdAndUpdate(auth.user._id, { photo }, { returnDocument: 'after', runValidators: true });
    if (!user) return json(req, { message: 'User no longer exists' }, 401);
    return json(req, { user: publicUser(user) });
  } catch (error) {
    console.error('PHOTO ERROR:', error);
    return json(req, { message: 'Error saving photo' }, 500);
  }
}
