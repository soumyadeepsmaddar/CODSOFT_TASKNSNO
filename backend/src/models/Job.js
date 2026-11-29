import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  jobType: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'], required: true },
  salary: { type: String, trim: true },
  description: { type: String, required: true },
  responsibilities: [String],
  qualifications: [String],
  skills: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

jobSchema.index({ title: 'text', company: 'text', location: 'text', category: 'text' });
export default mongoose.model('Job', jobSchema);
