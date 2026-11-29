const router = require('express').Router();
const { Attempt } = require('../models');
const auth = require('../middleware/auth');

router.get('/mine', auth, async (req, res) =>
  res.json(await Attempt.find({ user: req.userId }).select('-review -answers').sort('-createdAt')));

router.get('/:id', auth, async (req, res) => {
  const at = await Attempt.findOne({ _id: req.params.id, user: req.userId });
  if (!at) return res.status(404).json({ message: 'Result not found.' });
  res.json(at);
});

module.exports = router;
