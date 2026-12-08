import 'server-only';
import mongoose, { type InferSchemaType, type Model } from 'mongoose';

// Same schema and collection ("users") as the old mindmaze-auth Express server, so existing accounts keep working.
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    linkedin: { type: String, trim: true, maxlength: 200, default: '' },
    photo: { type: String, maxlength: 200_000, default: '' }, // small square data: URL, resized in the browser
    activeDays: { type: [String], default: [] }, // days played, 'YYYY-MM-DD' in the player's own time zone
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

// In `next dev`, rebuild the model when this module reloads: a cached one keeps the old fields and silently drops new ones.
if (process.env.NODE_ENV !== 'production' && mongoose.models.User) mongoose.deleteModel('User');
const User = (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>('User', userSchema);
export default User;
