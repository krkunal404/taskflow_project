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
*(To be documented after Phase 2: Database Development on the `database` branch.)*

## API Endpoint Documentation
*(To be documented after Phases 3–5: Backend Development on the `backend` branch.)*

## Testing Instructions
*(Automated Jest/Supertest and React Testing Library commands and manual test steps will be added as tests are implemented in Phases 2–5.)*

## Screenshots
*(To be added in Phase 6 / Final Quality Assurance.)*

## Known Limitations
*(To be updated upon completion of integration testing.)*

---

## AI Development Tools & Code0 Activity Log

| Date | Phase / Task | Tool / Activity | Verification & Outcome |
|---|---|---|---|
| | | | |
