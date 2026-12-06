import bcrypt from 'bcryptjs';
import { connectDb } from '@/lib/server/db';
import User from '@/lib/server/user.model';
import { json, preflight, publicUser, readBody, signToken } from '@/lib/server/auth';

export const OPTIONS = preflight;

// POST /api/auth/login
export async function POST(req: Request) {
  try {
    const { email, password } = await readBody(req);
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return json(req, { message: 'Email and password are required' }, 400);
    }

    await connectDb();
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    // same message for an unknown email and a wrong password (no user enumeration)
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!user || !valid) {
      return json(req, { message: 'Invalid email or password' }, 401);
    }

    return json(req, { message: 'Login successful', token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return json(req, { message: 'Error logging in' }, 500);
  }
}
