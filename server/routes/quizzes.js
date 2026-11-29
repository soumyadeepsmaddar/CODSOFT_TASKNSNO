const router = require('express').Router();
const { Quiz, Attempt, CATEGORIES } = require('../models');
const auth = require('../middleware/auth');

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const card = q => ({ _id: q._id, title: q.title, description: q.description, category: q.category,
  creator: q.createdBy && q.createdBy.name, questionCount: q.questions.length, createdAt: q.createdAt });

function parse(b) {
  const title = String(b.title || '').trim();
  if (!title) return { error: 'Quiz title is required.' };
  const questions = (Array.isArray(b.questions) ? b.questions : []).map(q => ({
    text: String(q.text || '').trim(),
    options: (Array.isArray(q.options) ? q.options : []).map(o => String(o).trim()),
    correctIndex: q.correctIndex, explanation: String(q.explanation || '').trim(),
  }));
  for (const [i, q] of questions.entries()) {
    if (!q.text) return { error: `Question ${i + 1} needs text.` };
    if (q.options.length < 2 || q.options.some(o => !o)) return { error: `Question ${i + 1} needs at least two filled-in options.` };
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length)
      return { error: `Mark the correct answer for question ${i + 1}.` };
  }
  const published = !!b.published;
  if (published && !questions.length) return { error: 'Add at least one question before publishing.' };
  return { data: { title, description: String(b.description || '').trim(),
    category: CATEGORIES.includes(b.category) ? b.category : 'General', questions, published } };
}

async function own(req, res) {
  const q = await Quiz.findById(req.params.id);
  if (!q) { res.status(404).json({ message: 'Quiz not found.' }); return null; }
  if (String(q.createdBy) !== req.userId) { res.status(403).json({ message: 'Only the creator can change this quiz.' }); return null; }
  return q;
}

router.get('/', async (req, res) => {
  const f = { published: true };
  if (req.query.search) f.title = new RegExp(esc(String(req.query.search)), 'i');
  if (req.query.category) f.category = String(req.query.category);
  const list = await Quiz.find(f).sort('-createdAt').limit(Math.min(+req.query.limit || 100, 100)).populate('createdBy', 'name');
  res.json(list.map(card));
});

router.get('/featured', async (req, res) => {
  const top = await Attempt.aggregate([{ $group: { _id: '$quiz', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 12 }]);
  const quizzes = await Quiz.find({ _id: { $in: top.map(t => t._id) }, published: true }).populate('createdBy', 'name');
  const rank = id => top.findIndex(t => String(t._id) === String(id));
  quizzes.sort((a, b) => rank(a._id) - rank(b._id));
  let out = quizzes.slice(0, 3);
  if (out.length < 3) { // top up with recent quizzes
    const more = await Quiz.find({ published: true, _id: { $nin: out.map(q => q._id) } }).sort('-createdAt').limit(3 - out.length).populate('createdBy', 'name');
    out = out.concat(more);
  }
  res.json(out.map(card));
});

router.get('/mine', auth, async (req, res) => res.json(await Quiz.find({ createdBy: req.userId }).sort('-createdAt')));

router.get('/:id/edit', auth, async (req, res) => { const q = await own(req, res); if (q) res.json(q); });

router.get('/:id', async (req, res) => {
  const q = await Quiz.findOne({ _id: req.params.id, published: true }).populate('createdBy', 'name');
  if (!q) return res.status(404).json({ message: 'This quiz is not available.' });
  // correct answers are never sent to the taker
  res.json({ ...card(q), questions: q.questions.map(x => ({ _id: x._id, text: x.text, options: x.options })) });
});

router.post('/', auth, async (req, res) => {
  const { data, error } = parse(req.body);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(await Quiz.create({ ...data, createdBy: req.userId }));
});

router.put('/:id', auth, async (req, res) => {
  const q = await own(req, res); if (!q) return;
  const { data, error } = parse(req.body);
  if (error) return res.status(400).json({ message: error });
  Object.assign(q, data); res.json(await q.save());
});

router.patch('/:id/publish', auth, async (req, res) => {
  const q = await own(req, res); if (!q) return;
  if (!q.published && !q.questions.length) return res.status(400).json({ message: 'Add at least one question before publishing.' });
  q.published = !q.published; res.json(await q.save());
});

router.delete('/:id', auth, async (req, res) => {
  const q = await own(req, res); if (!q) return;
  await q.deleteOne(); res.json({ message: 'Quiz deleted.' });
});

// Grading happens here, on the server, against the stored correct answers.
router.post('/:id/attempts', auth, async (req, res) => {
  const q = await Quiz.findOne({ _id: req.params.id, published: true });
  if (!q) return res.status(404).json({ message: 'This quiz is not available.' });
  const a = req.body.answers;
  if (!Array.isArray(a) || a.length !== q.questions.length ||
      a.some((x, i) => !Number.isInteger(x) || x < 0 || x >= q.questions[i].options.length))
    return res.status(400).json({ message: 'Answer every question before submitting.' });
  const review = q.questions.map((x, i) => ({ text: x.text, options: x.options, selected: a[i],
    correctIndex: x.correctIndex, isCorrect: a[i] === x.correctIndex, explanation: x.explanation }));
  const score = review.filter(r => r.isCorrect).length, total = review.length;
  const at = await Attempt.create({ user: req.userId, quiz: q._id, quizTitle: q.title, answers: a,
    score, total, percentage: Math.round((score / total) * 100), review });
  res.status(201).json(at);
});

module.exports = router;
