# Bubble — Online Quiz Maker (MERN)

React + Vite frontend, Express + MongoDB (Mongoose) backend, JWT auth, bcrypt password hashing, Axios.

## Structure

```
server/  models.js, server.js, seed.js, routes/{auth,quizzes,attempts}.js, middleware/auth.js
client/  src/{main.jsx,auth.jsx,api.js,components.jsx,styles.css}, src/pages/*
```

## Install and run

Requires Node.js 18+ and MongoDB (local or MongoDB Atlas).

1. Configure MongoDB:
   - Start local MongoDB, or
   - Create an Atlas cluster and copy its connection string.
2. Backend:
   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   # Set MONGO_URI and JWT_SECRET in server/.env
   npm run seed
   npm run dev
   ```
3. Frontend in a new terminal:
   ```powershell
   cd client
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Demo account

- Email: `demo@quiz.com`
- Password: `demo1234`

## Workflow

Register or log in → create a quiz → add questions and mark the correct option → publish → browse → take a quiz → submit → review the score and answers.

## Security

- Correct answers are never sent to quiz takers.
- Server-side grading occurs when answers are submitted.
- Attempts are write-only snapshots; later quiz edits do not change past results.
- Ownership is checked for edit, delete, and publish operations.
