import bcrypt from 'bcryptjs';
import User from '@/lib/server/user.model';
import { json, preflight, readBody, requireUser } from '@/lib/server/auth';

export const OPTIONS = preflight;

// POST /api/auth/change-password  (needs "Authorization: Bearer <token>")
export async function POST(req: Request) {
  try {
    const auth = await requireUser(req);
    if ('error' in auth) return auth.error;

    const { currentPassword, newPassword } = await readBody(req);
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return json(req, { message: 'Current and new password are required' }, 400);
    }
    if (newPassword.length < 8) {
      return json(req, { message: 'New password must be at least 8 characters' }, 400);
    }

    const user = await User.findById(auth.user._id).select('+password');
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return json(req, { message: 'Current password is incorrect' }, 401);
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    return json(req, { message: 'Password updated' });
  } catch (error) {
    console.error('CHANGE PASSWORD ERROR:', error);
    return json(req, { message: 'Error updating password' }, 500);
  }
}
