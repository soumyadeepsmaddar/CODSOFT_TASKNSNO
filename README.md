# CODSOFT_TASKNSNO — JobBoard MERN Application

A complete role-based job board for employers and job seekers.

## Features
- Employer and candidate registration/login with JWT
- Employer job posting, editing, deletion, applicants, status updates
- Candidate profile/resume management and application history
- Job search, filters, pagination, and details
- Resume uploads and duplicate application prevention
- Optional SMTP email notifications
- Responsive React interface

## Prerequisites
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas

## Install
```powershell
cd backend
npm install
copy .env.example .env
cd ../frontend
npm install
copy .env.example .env
```

## Configure
Edit `backend/.env`:
- `MONGO_URI`: local URI or Atlas connection string
- `JWT_SECRET`: a long random secret
- `CLIENT_URL`: frontend URL (default `http://localhost:5173`)
- Email variables are optional; leave `EMAIL_HOST` empty to disable email.

## Run
Terminal 1:
```powershell
cd backend
npm run seed
npm run dev
```
Terminal 2:
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173`.

## Demo accounts
- Employer: `employer@jobboard.com` / `Password123!`
- Candidate: `candidate@jobboard.com` / `Password123!`

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `GET /api/jobs`
- `GET /api/jobs/:id`
- Employer job CRUD: `/api/jobs/mine`, `/api/jobs`, `/api/jobs/:id`
- `POST /api/applications/job/:jobId` multipart resume
- Candidate applications: `/api/applications/mine`
- Employer applications/status: `/api/applications/job/:jobId`, `/api/applications/:id/status`

## Deployment
Build the frontend with `npm run build` and host `frontend/dist` on Netlify, Vercel, or a static host. Set `VITE_API_URL` to the deployed API URL. Deploy the backend to Render/Railway/Azure; set environment variables from `backend/.env.example`, serve MongoDB through Atlas, and configure `CLIENT_URL` to the frontend origin. Uploads require persistent disk or object storage in production.
