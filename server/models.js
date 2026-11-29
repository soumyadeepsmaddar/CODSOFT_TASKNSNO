const { Schema, model } = require('mongoose');
const CATEGORIES = ['General', 'Science', 'History', 'Technology', 'Geography', 'Arts', 'Sports'];

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}));

const QuestionSchema = new Schema({
  text: { type: String, required: true },
  options: { type: [String], validate: v => v.length >= 2 },
  correctIndex: { type: Number, required: true },
  explanation: { type: String, default: '' },
});

const Quiz = model('Quiz', new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, enum: CATEGORIES, default: 'General' },
  questions: [QuestionSchema],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  published: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}));

const Attempt = model('Attempt', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
  quizTitle: String,
  answers: [Number],
  score: Number,
  total: Number,
  percentage: Number,
  review: Schema.Types.Mixed, // snapshot of questions + correct answers at attempt time
  createdAt: { type: Date, default: Date.now },
}));

module.exports = { User, Quiz, Attempt, CATEGORIES };
