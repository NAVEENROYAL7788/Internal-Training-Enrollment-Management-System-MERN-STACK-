# FSD-32: Internal Training Enrollment Management System (SkillForge OS)

A production-ready full-stack MERN application for managing internal employee training cohorts, trainer rosters, and atomic seat-limit enforcement.

## Architecture

- **`/backend`**: Node.js, Express.js, MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`.
- **`/frontend`**: React 18 (Vite), Tailwind CSS, React Router, Axios, Lucide React, Framer Motion.

## MongoDB Collections

1. `users` — `_id`, `full_name`, `email` (unique), `password_hash`, `role` (`EMPLOYEE` | `TRAINER`), `department`, `is_active`, timestamps.
2. `training_programs` — `_id`, `trainer_id` (ref `users`), `title`, `description`, `seat_limit` (Int > 0), `enrolled_count` (Int >= 0), `start_date`, `end_date`, `status` (`OPEN` | `FULL` | `COMPLETED`), timestamps.
3. `enrollments` — `_id`, `training_id` (ref `training_programs`), `employee_id` (ref `users`), `status` (`ENROLLED` | `COMPLETED`), `enrolled_at`, `updated_at`, with a compound unique index on `{ training_id: 1, employee_id: 1 }`.
4. `auth_sessions` — `_id`, `user_id` (ref `users`), `token_hash` (unique), `expires_at`, `is_revoked`, `created_at`.

## Setup & Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Optional: seeds demo Trainer & Employee accounts and 5 training programs
npm run dev    # Starts API on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev    # Starts Vite dev server on http://localhost:5173
```

### Demo Accounts (after `npm run seed`)
- **Trainer:** `elena.trainer@company.com` / `Password@123`
- **Employee:** `aarav.employee@company.com` / `Password@123`
