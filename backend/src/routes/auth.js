import express from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const validate = (req, res, next) => { const errors = validationResult(req); return errors.isEmpty() ? next() : res.status(400).json({ message: errors.array()[0].msg }); };

router.post('/register', [body('name').trim().notEmpty(), body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 6 }), body('role').isIn(['employer', 'jobseeker'])], validate, async (req, res, next) => {
  try { const { name, email, password, role, companyName } = req.body; if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' }); const user = await User.create({ name, email, password, role, companyName }); res.status(201).json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName } }); } catch (e) { next(e); }
});
router.post('/login', [body('email').isEmail().normalizeEmail(), body('password').notEmpty()], validate, async (req, res, next) => {
  try { const user = await User.findOne({ email: req.body.email }).select('+password'); if (!user || !(await user.comparePassword(req.body.password))) return res.status(401).json({ message: 'Invalid email or password' }); res.json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, companyName: user.companyName } }); } catch (e) { next(e); }
});
router.get('/me', protect, (req, res) => res.json({ user: req.user }));
router.put('/profile', protect, async (req, res, next) => {
  try { const allowed = ['name','phone','location','headline','bio','skills','companyName','companyWebsite']; const updates = {}; allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; }); const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }); res.json({ user }); } catch (e) { next(e); }
});
export default router;
