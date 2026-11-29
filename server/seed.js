require('dotenv').config();
const mongoose = require('mongoose'), bcrypt = require('bcryptjs');
const { User, Quiz } = require('./models');
const Q = (text, options, correctIndex, explanation = '') => ({ text, options, correctIndex, explanation });
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteOne({ email: 'demo@quiz.com' });
  const u = await User.create({ name: 'Demo Teacher', email: 'demo@quiz.com', password: await bcrypt.hash('demo1234', 10) });
  await Quiz.deleteMany({ createdBy: u._id });
  await Quiz.create([
    { title: 'Solar System Basics', category: 'Science', description: 'Ten minutes among the planets.', createdBy: u._id, published: true, questions: [
      Q('Which planet is closest to the Sun?', ['Venus', 'Mercury', 'Mars', 'Earth'], 1, 'Mercury orbits at about 58 million km.'),
      Q('Which planet has the most prominent rings?', ['Saturn', 'Neptune', 'Mars', 'Mercury'], 0),
      Q('What is the largest planet?', ['Earth', 'Saturn', 'Jupiter', 'Uranus'], 2, 'Jupiter holds more than twice the mass of all other planets combined.'),
      Q('How many planets orbit the Sun?', ['7', '8', '9', '10'], 1) ] },
    { title: 'JavaScript Fundamentals', category: 'Technology', description: 'Check what you know about the language of the web.', createdBy: u._id, published: true, questions: [
      Q('Which keyword declares a block-scoped variable?', ['var', 'let', 'def', 'dim'], 1),
      Q('What does JSON stand for?', ['JavaScript Object Notation', 'Java Standard Object Name', 'JavaScript Online Network', 'None of these'], 0),
      Q('typeof null returns…', ['"null"', '"undefined"', '"object"', '"number"'], 2, 'A long-standing quirk of the language.') ] },
    { title: 'World Capitals', category: 'Geography', description: 'Match the country to its capital.', createdBy: u._id, published: true, questions: [
      Q('Capital of Australia?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2),
      Q('Capital of Canada?', ['Toronto', 'Ottawa', 'Vancouver', 'Montreal'], 1),
      Q('Capital of Brazil?', ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], 2) ] },
    { title: 'Draft: Renaissance Art', category: 'Arts', description: 'An unpublished draft.', createdBy: u._id, published: false, questions: [
      Q('Who painted the Mona Lisa?', ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Botticelli'], 2) ] },
  ]);
  console.log('Seeded. Log in with demo@quiz.com / demo1234'); process.exit(0);
})();
