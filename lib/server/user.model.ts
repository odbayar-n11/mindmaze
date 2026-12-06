import 'server-only';
import mongoose, { type InferSchemaType, type Model } from 'mongoose';

// Same schema and collection ("users") as the old mindmaze-auth Express server, so existing accounts keep working.
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

// reuse the compiled model when `next dev` reloads this module
const User = (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>('User', userSchema);
export default User;
