import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { protect, authorize } from '../middleware/auth.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();
const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({ destination: uploadDir, filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname)}`) });
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_req, file, cb) => ['.pdf','.doc','.docx'].includes(path.extname(file.originalname).toLowerCase()) ? cb(null,true) : cb(new Error('Resume must be PDF, DOC, or DOCX')) });

router.post('/job/:jobId', protect, authorize('jobseeker'), upload.single('resume'), async (req, res, next) => {
  try { const job = await Job.findById(req.params.jobId); if (!job) { if(req.file) fs.unlinkSync(req.file.path); return res.status(404).json({ message: 'Job not found' }); } const exists = await Application.findOne({ job: job._id, candidate: req.user._id }); if (exists) { if(req.file) fs.unlinkSync(req.file.path); return res.status(409).json({ message: 'You have already applied for this job' }); } if (!req.file) return res.status(400).json({ message: 'Resume is required' }); const application = await Application.create({ job: job._id, candidate: req.user._id, coverLetter: req.body.coverLetter || '', resume: `/uploads/${req.file.filename}` }); await sendEmail({ to: req.user.email, subject: `Application received: ${job.title}`, text: `Your application for ${job.title} at ${job.company} was received.` }); res.status(201).json({ application }); } catch (e) { next(e); }
});
router.get('/mine', protect, authorize('jobseeker'), async (req, res, next) => { try { res.json({ applications: await Application.find({ candidate: req.user._id }).populate('job').sort({ createdAt: -1 }) }); } catch (e) { next(e); } });
router.get('/job/:jobId', protect, authorize('employer'), async (req, res, next) => { try { const job = await Job.findOne({ _id: req.params.jobId, employer: req.user._id }); if (!job) return res.status(404).json({ message: 'Job not found' }); res.json({ applications: await Application.find({ job: job._id }).populate('candidate','name email phone location headline skills resume').sort({ createdAt: -1 }) }); } catch (e) { next(e); } });
router.patch('/:id/status', protect, authorize('employer'), async (req, res, next) => { try { if (!['Pending','Accepted','Rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' }); const application = await Application.findById(req.params.id).populate('job candidate'); if (!application || String(application.job.employer) !== String(req.user._id)) return res.status(404).json({ message: 'Application not found' }); application.status = req.body.status; await application.save(); await sendEmail({ to: application.candidate.email, subject: `Application status: ${application.status}`, text: `Your application for ${application.job.title} at ${application.job.company} is now ${application.status}.` }); res.json({ application }); } catch (e) { next(e); } });
router.put('/resume', protect, authorize('jobseeker'), upload.single('resume'), async (req, res, next) => { try { if (!req.file) return res.status(400).json({ message: 'Resume is required' }); req.user.resume = `/uploads/${req.file.filename}`; await req.user.save(); res.json({ resume: req.user.resume }); } catch (e) { next(e); } });
export default router;
