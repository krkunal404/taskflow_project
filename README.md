# TaskFlow — Collaborative Project & Task Management System

TaskFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) project and task management application designed for team collaboration, deadline tracking, and Kanban-based workflow management.

---

## Live Deployment

- **Frontend (Vercel):** https://taskflow-project-fawn.vercel.app
- **Backend API (Render):** https://taskflow-project-o5cb.onrender.com
- **API Health Check:** https://taskflow-project-o5cb.onrender.com/api/health

---

## Problem Statement

Small teams and project contributors often struggle with scattered task lists, unclear ownership, and missing visibility into project progress. TaskFlow solves this by providing a centralized SaaS-style workspace where authenticated users can organize projects, invite team members, assign tasks with priorities and due dates, and track progress across a Kanban board backed by persistent MongoDB storage.

---

## Core Features

- **Authentication & Security:** Project Owner registration with company linkage, Email/Password & Google OAuth login, Forgot/Reset Password flow, bcrypt password hashing, HS256 JWT authentication, Helmet headers, and auth rate limiting.
- **Role-Based Hierarchy & Governance:** Managers (`project.owner` / `role: 'manager'`) create projects, add company employees, and assign/edit tasks; Employees advance assigned tasks forward (`To Do` → `In Progress` → `Done`) with submission locking.
- **Dashboard & Workload Analytics:** Real-time project and task statistics, upcoming deadlines, per-member stacked workload bar charts, bottleneck detection, and one-click helper reassignment.
- **Project-Wise Audit Logs:** Tamper-proof task activity history (`Task Created`, `Task Updated`, `Status Updated`, `Task Submitted`) visible to Project Managers and Managers.
- **Kanban Board & Filtering:** Drag-and-drop Kanban columns, forward-only status controls, search by title, filter by status/priority/assignee, sort by creation or due date, and Dark/Light mode toggle.

---

## Technology Stack

### Frontend
- React.js with Vite (JavaScript)
- Tailwind CSS
- React Router DOM
- Axios
- Context API
- Lucide React

### Backend
- Node.js & Express.js
- MongoDB Atlas & Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `dotenv`
- `express-validator`

### Testing
- Jest & Supertest (Backend)
- React Testing Library (Frontend)

---

## Project Architecture

```text
taskflow_project/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── tests/
│   └── package.json
├── TASK.md
├── README.md
├── .gitignore
├── .env.example
└── package.json
```

---

## Git Branching Strategy & Pull Request Workflow

| Branch | Purpose |
|---|---|
| `main` | Stable integration and production-ready code |
| `database` | MongoDB Atlas connection, Mongoose models, indexes, and DB tests |
| `backend` | Express server, REST APIs, auth/JWT middleware, validation, and API tests |
| `frontend` | React + Vite UI, Tailwind CSS, routing, state, and component tests |

### Pull Request Workflow
1. All feature work happens on its dedicated branch (`database`, `backend`, or `frontend`).
2. Changes are tested locally and documented in `TASK.md`.
3. Branches are pushed and merged into `main` via Pull Requests in order:
   1. `database` → `main`
   2. `backend` → `main`
   3. `frontend` → `main`
4. Integration tests are run on `main` after each merge.

---

## Environment Variable Configuration

Copy `.env.example` (or `backend/.env.example`) to `backend/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

Never commit `.env` files or real credentials to Git.

---

## Installation & Running Locally

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run Backend (Port `5000`)
```bash
npm run dev:backend
```

### 3. Run Frontend (Port `5173`)
```bash
npm run dev:frontend
```

The Vite dev server proxies `/api` requests to `http://localhost:5000`.

---

## Database Schema

### `User`
- `name` (`String`, required, 2–50 chars, trimmed)
- `email` (`String`, required, unique, lowercase, regex-validated, indexed)
- `company` (`String`, trimmed, max 100 chars, indexed)
- `role` (`'manager' | 'employee'`, default `'employee'`)
- `authProvider` (`'local' | 'google'`, default `'local'`)
- `googleId` (`String`, unique, sparse)
- `password` (`String`, required for `'local'`, min 6 chars, `select: false`, bcrypt-hashed via `pre('save')`)
- `resetPasswordToken`, `resetPasswordExpires` (`select: false`, SHA-256 hashed 15-minute reset token)
- `createdAt`, `updatedAt` (`timestamps: true`)

### `Project`
- `name` (`String`, required, 2–100 chars, trimmed)
- `description` (`String`, max 1000 chars)
- `owner` (`ObjectId` ref `User`, required, indexed)
- `members` (`[ObjectId]` ref `User`, indexed; `owner` automatically included & deduplicated)
- `createdAt`, `updatedAt` (`timestamps: true`)

### `Task`
- `title` (`String`, required, 2–150 chars, trimmed)
- `description` (`String`, max 2000 chars)
- `status` (`'To Do' | 'In Progress' | 'Done'`, default `'To Do'`)
- `priority` (`'Low' | 'Medium' | 'High'`, default `'Medium'`)
- `dueDate` (`Date | null`)
- `project` (`ObjectId` ref `Project`, required)
- `assignedTo` (`ObjectId | null` ref `User`, must belong to `project.members`)
- `createdBy` (`ObjectId` ref `User`, required)
- `activityLog` (`[{ action, details, performedBy (User ref), timestamp }]`, immutable server-appended audit trail)
- Indexes: `{ project, status }`, `{ project, priority }`, `{ assignedTo, status }`, `{ dueDate }`, `{ createdAt: -1 }`
- `createdAt`, `updatedAt` (`timestamps: true`)

---

## API Endpoint Documentation

All protected routes require `Authorization: Bearer <jwt_token>`.

### Authentication
- `POST /api/auth/register` — Register a new Project Owner (`name`, `email`, `password`, `company?`) → `201`
- `POST /api/auth/login` — Login with `email` and `password` → `200`
- `POST /api/auth/google` — Verify Google ID token and sign in / create Project Owner → `200`
- `POST /api/auth/forgot-password` — Generate a 15-minute password reset token → `200`
- `POST /api/auth/reset-password` — Reset password using token and `newPassword` → `200`
- `GET /api/auth/me` — Get current authenticated user → `200`

### Projects
- `POST /api/projects` — Create a project (`name`, `description?`, `members?`) → `201`
- `GET /api/projects` — List projects owned by or shared with current user (paginated) → `200`
- `GET /api/projects/:id` — Get project details (member/owner only) → `200`
- `PUT /api/projects/:id` — Update project (owner only) → `200`
- `DELETE /api/projects/:id` — Delete project and its tasks (owner only) → `200`

### Tasks
- `POST /api/tasks` — Create task in a project (member/owner only; `assignedTo` must be a project member) → `201`
- `GET /api/tasks` — List tasks with `search`, `status`, `priority`, `assignedTo`, `project`, `sortBy`, `order`, `page`, `limit` → `200`
- `GET /api/tasks/:id` — Get task details → `200`
- `PUT /api/tasks/:id` — Update task fields → `200`
- `PATCH /api/tasks/:id/status` — Update task status (`To Do`, `In Progress`, `Done`) → `200`
- `DELETE /api/tasks/:id` — Delete task → `200`

### Profile & Company Directory
- `GET /api/users` — List/search employees in your company (excludes password hashes) → `200`
- `POST /api/users` — Add a company employee or manager (Manager only) → `201`
- `GET /api/users/profile` — Get current user profile → `200`
- `PUT /api/users/profile` — Update `name` and/or `email` → `200`
- `PUT /api/users/change-password` — Change password (`currentPassword`, `newPassword`) → `200`

---

## Testing Instructions

### Automated Tests

Run backend Jest + Supertest suites:
```bash
npm --prefix backend test
```
*(Add your MongoDB Atlas `MONGO_URI` and `JWT_SECRET` to `backend/.env` to also execute the live Atlas integration test blocks.)*

Run frontend Vitest + React Testing Library suites, lint, and production build:
```bash
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

### Manual End-to-End Verification
1. Set `MONGO_URI` and `JWT_SECRET` in `backend/.env`.
2. Start backend (`npm run dev:backend`) and frontend (`npm run dev:frontend`).
3. Register a new user at `/register`, verify redirect to `/dashboard`.
4. Create a project on `/projects`, open `/projects/:id`, and add tasks with priorities and due dates.
5. Open `/kanban`, filter/search/sort tasks, and move tasks between `To Do`, `In Progress`, and `Done` (reload page to verify MongoDB persistence).
6. Visit `/profile` to update your name or change your password.

---

## Screenshots

### Workspace Dashboard
![TaskFlow Dashboard](docs/screenshots/dashboard.png)

### Landing Page & Workspace Preview
![TaskFlow Workspace Preview](frontend/src/assets/hero-workspace.jpg)

### Project Task Audit Log (Manager Only)
![Project Task Audit Log](docs/screenshots/audit-log.png)

### Forward-Only Task Card
![Task Card](docs/screenshots/task-card.png)

### Team Collaboration
![Team Collaboration](frontend/src/assets/team-collab.jpg)

## Known Limitations
- **Forgot Password Email Delivery (Resend Domain Requirement):** Sending real Forgot Password email links to arbitrary users via Resend requires a verified custom domain connected to Resend. Without a verified domain, `POST /api/auth/forgot-password` provides the 15-minute reset link/token directly in non-production mode (`NODE_ENV !== 'production'`).
- Google OAuth requires configuring `GOOGLE_CLIENT_ID` in `backend/.env` and `VITE_GOOGLE_CLIENT_ID` in `frontend/.env` with `http://localhost:5173` added to Authorized JavaScript Origins.

---

## AI Development Tools Usage

### Gemini (Antigravity AI Agent)
- **Backend & Database Architecture:** Designed Mongoose models (`User`, `Project`, `Task`), company-scoped data isolation, forward-only task status enforcement, and immutable server-side `activityLog` tracking.
- **REST API & Validation:** Implemented Express controllers and routes for Authentication, Projects, Tasks, and Company Employee Management with `express-validator`, HS256 JWTs, and centralized error handling.
- **Frontend SaaS UI & UX:** Built the React + Vite + Tailwind CSS v4 interface including the Landing page, split-panel Login/Register, Dashboard, Kanban board, Team directory, Workload bottleneck bar chart, Audit Logs, and Dark/Light mode.
- **Automated Testing:** Created and verified backend Jest + Supertest suites (`21/21` passing) and frontend Vitest + React Testing Library tests (`8/8` passing).

### Code0
- **MongoDB Connectivity:** Configured MongoDB Atlas connection (`db.js`), resolved Mongoose 9 `pre('save')` hook behavior in `Project.js`, and added `seedDemo.js` for workspace seeding.
- **Rate Limiting & Security Headers:** Added `express-rate-limit` on `/api/auth/*` endpoints and `helmet()` HTTP security headers in `app.js`.
- **Forgot Password Flow:** Implemented SHA-256 hashed 15-minute reset tokens (`POST /api/auth/forgot-password` & `/reset-password`) paired with `ForgotPasswordPage` and `ResetPasswordPage`.
- **Google OAuth2 Integration:** Added Google Identity Services sign-in on `LoginPage` and server-side Google ID token verification (`POST /api/auth/google`).
- **Security Code Review & Testing:** Audited the `backend` branch, logged and resolved cross-tenant IDOR, manager guard, and role validation issues (GitHub Issues `#3`–`#6`), and verified all `21` backend + `8` frontend tests.

---

## Future Works
- **Production Email Delivery:** Connect a verified custom domain to Resend (or configure an SMTP provider such as `nodemailer`) to deliver Forgot Password email links directly to users' inboxes in production.
- **Real-Time Collaboration:** Add WebSockets (Socket.IO) so Kanban card moves, task assignments, and audit logs update live across connected teammates.
- **Task Comments & Attachments:** Allow team members to discuss deliverables and attach documents directly inside task cards.
- **Report Exports:** Add CSV and PDF export for the Manager Workload & Bottleneck Report and Project Audit Logs.
- **CI/CD Pipeline:** Configure GitHub Actions to run `npm test`, `npm run lint`, and `vite build` automatically on every Pull Request.
