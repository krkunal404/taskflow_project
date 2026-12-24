# TaskFlow — Collaborative Project & Task Management System

TaskFlow is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) project and task management application designed for team collaboration, deadline tracking, and Kanban-based workflow management.

---

## Problem Statement

Small teams and project contributors often struggle with scattered task lists, unclear ownership, and missing visibility into project progress. TaskFlow solves this by providing a centralized SaaS-style workspace where authenticated users can organize projects, invite team members, assign tasks with priorities and due dates, and track progress across a Kanban board backed by persistent MongoDB storage.

---

## Core Features

- **Authentication & Security:** User registration, login, logout, bcrypt password hashing, JWT authentication, protected routes, and profile/password management.
- **Dashboard:** Real-time project and task statistics, recent projects, task overview, and upcoming deadlines.
- **Project Management:** Create, view, edit, and delete projects; manage project descriptions, owners, and team members; track project progress.
- **Task Management & Kanban Board:** Create, edit, delete, and assign tasks with priorities (`Low`, `Medium`, `High`) and statuses (`To Do`, `In Progress`, `Done`) across a responsive Kanban board.
- **Search, Filtering & Sorting:** Search tasks by title; filter by status, priority, and assignee; sort by creation date or due date.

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
- `password` (`String`, required, min 6 chars, `select: false`, bcrypt-hashed via `pre('save')`)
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
- Indexes: `{ project, status }`, `{ project, priority }`, `{ assignedTo, status }`, `{ dueDate }`, `{ createdAt: -1 }`
- `createdAt`, `updatedAt` (`timestamps: true`)

---

## API Endpoint Documentation

All protected routes require `Authorization: Bearer <jwt_token>`.

### Authentication
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`) → `201`
- `POST /api/auth/login` — Login with `email` and `password` → `200`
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

### Profile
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
*(Capture and attach screenshots of Dashboard, Projects, Kanban Board, and Profile pages after connecting your live MongoDB Atlas cluster.)*

## Known Limitations
- Live MongoDB Atlas persistence tests in `backend/tests/database.test.js` and `backend/tests/api.test.js` are skipped automatically until `MONGO_URI` is configured in `backend/.env`.
- Adding project members via the Project modal currently accepts MongoDB User IDs (visible on each user's Profile page).

---

## AI Development Tools & Code0 Activity Log

| Date | Phase / Task | Tool / Activity | Verification & Outcome |
|---|---|---|---|
| | | | |
