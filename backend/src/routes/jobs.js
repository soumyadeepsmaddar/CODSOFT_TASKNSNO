import express from 'express';
import { body, validationResult } from 'express-validator';
import Job from '../models/Job.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.get('/', async (req, res, next) => {
  try { const { search, location, category, jobType, page = 1, limit = 9 } = req.query; const query = { isActive: true }; if (search) query.$text = { $search: search }; if (location) query.location = new RegExp(location, 'i'); if (category) query.category = new RegExp(category, 'i'); if (jobType) query.jobType = jobType; const skip = (Number(page) - 1) * Number(limit); const [jobs, total] = await Promise.all([Job.find(query).populate('employer','name companyName').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)), Job.countDocuments(query)]); res.json({ jobs, pagination: { page: Number(page), pages: Math.ceil(total / Number(limit)), total } }); } catch (e) { next(e); }
});
router.get('/mine', protect, authorize('employer'), async (req, res, next) => { try { res.json({ jobs: await Job.find({ employer: req.user._id }).sort({ createdAt: -1 }) }); } catch (e) { next(e); } });
router.get('/:id', async (req, res, next) => { try { const job = await Job.findById(req.params.id).populate('employer','name companyName companyWebsite location'); if (!job) return res.status(404).json({ message: 'Job not found' }); res.json({ job }); } catch (e) { next(e); } });
router.post('/', protect, authorize('employer'), [body('title').trim().notEmpty(), body('company').trim().notEmpty(), body('location').trim().notEmpty(), body('category').trim().notEmpty(), body('jobType').notEmpty(), body('description').trim().notEmpty()], (req,res,next) => { const errors=validationResult(req); if(!errors.isEmpty()) return res.status(400).json({message:errors.array()[0].msg}); next(); }, async (req, res, next) => { try { const payload = { ...req.body, employer: req.user._id }; const job = await Job.create(payload); res.status(201).json({ job }); } catch (e) { next(e); } });
router.put('/:id', protect, authorize('employer'), async (req, res, next) => { try { const job = await Job.findOne({ _id: req.params.id, employer: req.user._id }); if (!job) return res.status(404).json({ message: 'Job not found or not owned by you' }); Object.assign(job, req.body); await job.save(); res.json({ job }); } catch (e) { next(e); } });
router.delete('/:id', protect, authorize('employer'), async (req, res, next) => { try { const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id }); if (!job) return res.status(404).json({ message: 'Job not found or not owned by you' }); res.json({ message: 'Job deleted' }); } catch (e) { next(e); } });
export default router;
