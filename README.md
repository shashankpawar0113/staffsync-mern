# StaffSync

StaffSync is a full-stack human resources management system for managing employees, leave requests, attendance, trainings, announcements, and employee profiles.

## Features

- Role-based authentication for HR, managers, and employees
- Employee directory and employee profile management
- Leave request submission and approval workflow
- Employee check-in and check-out tracking
- Training program management and enrollment
- Company announcements
- Dashboard statistics and recent activity
- MongoDB-backed demo data

## Tech Stack

**Frontend**

- React 18
- React Router
- Bootstrap 5
- Bootstrap Icons
- Axios

**Backend**

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

## Project Structure

```text
staffsync-mern/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── api.js
│       └── App.js
└── server/                 # Express and MongoDB backend
    ├── config/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── seed.js
    └── server.js
```

## Prerequisites

- Node.js 18 or later
- npm
- A MongoDB database (MongoDB Atlas or local MongoDB)

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/shashankpawar0113/staffsync-mern.git
cd staffsync-mern
```

### 2. Configure the backend

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MongoDB connection string and a JWT secret:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/staffsync
JWT_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
```

### 3. Seed demo data

```bash
npm run seed
```

### 4. Start the backend

```bash
npm run dev
```

The API will be available at `http://localhost:5000/api`. The health check is available at `http://localhost:5000/api/health`.

### 5. Configure and start the frontend

Open another terminal:

```bash
cd client
npm install
npm start
```

The frontend will open at `http://localhost:3000`.

By default, the React app connects to `http://localhost:5000/api`. To use another backend URL, create `client/.env`:

```env
REACT_APP_API_URL=https://your-api.example.com/api
```

## Demo Accounts

All demo accounts use the password `password123`.

| Role | Email |
|---|---|
| HR | `hr@staffsync.com` |
| Manager | `manager@staffsync.com` |
| Employee | `employee@staffsync.com` |

Running `npm run seed` in the server directory replaces the existing seeded users and application data with the demo dataset.

## API Overview

| Resource | Main endpoints |
|---|---|
| Authentication | `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| Employees | `GET /api/employees`, `GET /api/employees/stats`, employee CRUD routes |
| Leaves | `GET /api/leaves`, `POST /api/leaves`, leave status and delete routes |
| Attendance | `GET /api/attendance`, `GET /api/attendance/today`, check-in and check-out |
| Announcements | `GET /api/announcements`, HR create and delete routes |
| Trainings | `GET /api/trainings`, manager/HR create, update, and delete routes |

All protected endpoints require:

```text
Authorization: Bearer <jwt_token>
```

## Available Scripts

### Frontend

Run these from `client/`:

```bash
npm start
npm run build
npm test
```

### Backend

Run these from `server/`:

```bash
npm run dev
npm start
npm run seed
```

## Deployment

The repository includes Vercel configuration for both applications:

- `server/vercel.json` deploys the Express API.
- `client/vercel.json` rewrites routes to `index.html` for React Router.

Configure `MONGO_URI`, `JWT_SECRET`, and `NODE_ENV=production` in the backend deployment environment. Set `REACT_APP_API_URL` in the frontend deployment environment to the deployed API base URL.
