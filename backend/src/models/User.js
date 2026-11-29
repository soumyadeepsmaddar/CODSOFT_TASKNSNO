import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['employer', 'jobseeker'], required: true },
  companyName: { type: String, trim: true },
  companyWebsite: { type: String, trim: true },
  phone: { type: String, trim: true },
  location: { type: String, trim: true },
  headline: { type: String, trim: true },
  bio: { type: String, maxlength: 2000 },
  skills: [{ type: String, trim: true }],
  resume: { type: String }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.comparePassword = function (password) { return bcrypt.compare(password, this.password); };
export default mongoose.model('User', userSchema);
