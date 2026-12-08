import bcrypt from 'bcryptjs';
import User from '@/lib/server/user.model';
import { EMAIL_RE, json, preflight, publicUser, readBody, requireUser } from '@/lib/server/auth';

export const OPTIONS = preflight;

const PHONE_RE = /^\+?[\d\s()-]{6,19}$/;
// only LinkedIn profile addresses: the value is shown as a link, so nothing else may get through
const LINKEDIN_RE = /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([^/?#\s]+)\/?(?:[?#]\S*)?$/i;

// POST /api/auth/profile  (needs "Authorization: Bearer <token>"). An empty phone or LinkedIn clears it.
// Changing the email (what you log in with) also needs currentPassword.
export async function POST(req: Request) {
  try {
    const auth = await requireUser(req);
    if ('error' in auth) return auth.error;

    const body = await readBody(req);
    if (
      typeof body.username !== 'string' ||
      typeof body.email !== 'string' ||
      typeof body.phone !== 'string' ||
      typeof body.linkedin !== 'string'
    ) {
      return json(req, { message: 'Username, email, phone and LinkedIn are required' }, 400);
    }
    const username = body.username.trim();
    if (username.length < 2 || username.length > 40) {
      return json(req, { message: 'Username must be 2 to 40 characters' }, 400);
    }
    const email = body.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return json(req, { message: 'Invalid email address' }, 400);
    }
    const phone = body.phone.trim();
    if (phone && !PHONE_RE.test(phone)) {
      return json(req, { message: 'Invalid phone number' }, 400);
    }
    const link = body.linkedin.trim();
    const handle = LINKEDIN_RE.exec(link)?.[1];
    if (link && (!handle || link.length > 160)) {
      return json(req, { message: 'Use a LinkedIn profile link, like linkedin.com/in/your-name' }, 400);
    }

    if (email !== auth.user.email) {
      const current = await User.findById(auth.user._id).select('+password');
      if (!current || typeof body.currentPassword !== 'string' || !(await bcrypt.compare(body.currentPassword, current.password))) {
        return json(req, { message: 'Enter your current password to change the email' }, 403);
      }
      if (await User.exists({ email })) {
        return json(req, { message: 'That email is already used by another account' }, 409);
      }
    }

    const user = await User.findByIdAndUpdate(
      auth.user._id,
      { username, email, phone, linkedin: handle ? `https://www.linkedin.com/in/${handle}` : '' },
      { returnDocument: 'after', runValidators: true },
    );
    if (!user) return json(req, { message: 'User no longer exists' }, 401);
    return json(req, { user: publicUser(user) });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return json(req, { message: 'That email is already used by another account' }, 409);
    }
    console.error('PROFILE ERROR:', error);
    return json(req, { message: 'Error saving profile' }, 500);
  }
}
