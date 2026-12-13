import User from '@/lib/server/user.model';
import { json, preflight, readBody, requireUser } from '@/lib/server/auth';

export const OPTIONS = preflight;

// POST /api/auth/activity  (needs "Authorization: Bearer <token>"). { day: 'YYYY-MM-DD' } = the player's today.
export async function POST(req: Request) {
  try {
    const auth = await requireUser(req);
    if ('error' in auth) return auth.error;

    const { day } = await readBody(req);
    // the player's today can differ from the server's by a day (time zones), never more
    const near = [-1, 0, 1].map((n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10));
    if (typeof day !== 'string' || !near.includes(day)) {
      return json(req, { message: 'Invalid day' }, 400);
    }

    await User.updateOne({ _id: auth.user._id }, { $addToSet: { activeDays: day } });
    return json(req, { message: 'Saved' });
  } catch (error) {
    console.error('ACTIVITY ERROR:', error);
    return json(req, { message: 'Error saving activity' }, 500);
  }
}
