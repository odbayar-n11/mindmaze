import bcrypt from 'bcryptjs';
import { connectDb } from '@/lib/server/db';
import User from '@/lib/server/user.model';
import { EMAIL_RE, json, preflight, publicUser, readBody, signToken } from '@/lib/server/auth';

export const OPTIONS = preflight;

// POST /api/auth/signup
export async function POST(req: Request) {
  try {
    const { username, email, password } = await readBody(req);

    if (!username || !email || !password) {
      return json(req, { message: 'Username, email and password are required' }, 400);
    }
    if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
      return json(req, { message: 'Invalid email address' }, 400);
    }
    if (typeof password !== 'string' || password.length < 8) {
      return json(req, { message: 'Password must be at least 8 characters' }, 400);
    }
    const name = String(username).trim();
    if (name.length < 2 || name.length > 40) {
      return json(req, { message: 'Username must be 2 to 40 characters' }, 400);
    }

    await connectDb();
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) {
      return json(req, { message: 'User already exists' }, 409);
    }

    const user = await User.create({
      username: name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });

    return json(req, { message: 'Account created successfully', token: signToken(user), user: publicUser(user) }, 201);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return json(req, { message: 'User already exists' }, 409);
    }
    console.error('SIGNUP ERROR:', error);
    return json(req, { message: 'Error registering user' }, 500);
  }
}
