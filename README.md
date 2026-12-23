# Taskflow Project

Full-stack project with a React + Vite frontend and a Node.js + Express backend.

## Structure

- `frontend/` — React + Vite application
- `backend/` — Node.js + Express API server

## Getting Started

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Run in development

Start the backend (runs on `http://localhost:5000`):

```bash
npm run dev:backend
```

Start the frontend (runs on `http://localhost:5173`, proxies `/api` to the backend):

```bash
npm run dev:frontend
```
