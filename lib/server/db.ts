import 'server-only';
import mongoose from 'mongoose';

// One MongoDB connection per server instance. On Vercel each function instance is reused between requests,
// and in `next dev` modules reload on every edit, so the connection is kept on globalThis.
const cache = globalThis as unknown as { mongoose?: Promise<typeof mongoose> };

export function connectDb() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set (see .env.example)');
  cache.mongoose ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
    cache.mongoose = undefined; // let the next request try again
    throw err;
  });
  return cache.mongoose;
}
