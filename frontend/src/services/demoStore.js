export const DEMO_MODE_KEY = 'taskflow_demo_mode';

export function isDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === '1';
}

export function enableDemoMode() {
  localStorage.setItem(DEMO_MODE_KEY, '1');
}

export function disableDemoMode() {
  localStorage.removeItem(DEMO_MODE_KEY);
}

const DEMO_USER = {
  _id: 'demo-user-1',
  name: 'Jordan Taylor',
  email: 'demo@taskflow.app',
  company: 'Acme Operations',
  role: 'manager',
  createdAt: '2026-12-01T09:00:00.000Z',
};

const DEMO_TEAMMATE = {
  _id: 'demo-user-2',
  name: 'Alex Morgan',
  email: 'alex@taskflow.app',
  company: 'Acme Operations',
  role: 'employee',
};

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

let demoUserState = { ...DEMO_USER };
let demoDirectory = [
  { ...DEMO_USER },
  { ...DEMO_TEAMMATE, createdAt: '2026-12-03T10:30:00.000Z' },
];

let demoProjects = [
  {
    _id: 'demo-proj-1',
    name: 'Q1 Product Launch',
    description: 'Coordinate engineering, QA, and release readiness for the Q1 rollout.',
    owner: { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
    members: [
      { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
      DEMO_TEAMMATE,
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    _id: 'demo-proj-2',
    name: 'Client Portal Migration',
    description: 'Migrate customer dashboards and authentication to the new API.',
    owner: { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
    members: [
      { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
      DEMO_TEAMMATE,
    ],
    createdAt: '2026-12-14T14:30:00.000Z',
  },
];

let demoTasks = [
  {
    _id: 'demo-task-1',
    title: 'Finalize API contract for billing endpoints',
    description: 'Review OpenAPI schema and confirm error codes with frontend team.',
    status: 'Done',
    priority: 'High',
    dueDate: new Date(now - 2 * day).toISOString(),
    project: { _id: 'demo-proj-1', name: 'Q1 Product Launch', owner: DEMO_USER._id },
    assignedTo: { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
    createdAt: '2026-12-15T09:00:00.000Z',
    activityLog: [
      { _id: 'log-1', action: 'Task Created', details: 'Created task and assigned to Jordan Taylor', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-15T09:00:00.000Z' },
      { _id: 'log-2', action: 'Task Submitted', details: 'Moved from In Progress to Done', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-18T16:20:00.000Z' },
    ],
  },
  {
    _id: 'demo-task-2',
    title: 'Implement role-based access middleware',
    description: 'Ensure project owners and members have distinct permissions.',
    status: 'In Progress',
    priority: 'High',
    dueDate: new Date(now + 2 * day).toISOString(),
    project: { _id: 'demo-proj-1', name: 'Q1 Product Launch', owner: DEMO_USER._id },
    assignedTo: DEMO_TEAMMATE,
    createdAt: '2026-12-16T11:00:00.000Z',
    activityLog: [
      { _id: 'log-3', action: 'Task Created', details: 'Assigned to Alex Morgan', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-16T11:00:00.000Z' },
      { _id: 'log-4', action: 'Status Updated', details: 'Moved from To Do to In Progress', performedBy: { _id: DEMO_TEAMMATE._id, name: DEMO_TEAMMATE.name }, timestamp: '2026-12-19T10:45:00.000Z' },
    ],
  },
  {
    _id: 'demo-task-3',
    title: 'Prepare release checklist & smoke tests',
    description: 'Verify staging environment health checks before production cutover.',
    status: 'To Do',
    priority: 'Medium',
    dueDate: new Date(now + 5 * day).toISOString(),
    project: { _id: 'demo-proj-1', name: 'Q1 Product Launch', owner: DEMO_USER._id },
    assignedTo: { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
    createdAt: '2026-12-17T08:30:00.000Z',
    activityLog: [
      { _id: 'log-5', action: 'Task Created', details: 'Assigned to Jordan Taylor', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-17T08:30:00.000Z' },
    ],
  },
  {
    _id: 'demo-task-4',
    title: 'Audit session timeout & token refresh flow',
    description: 'Confirm expired JWTs redirect cleanly to /login.',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: new Date(now + 3 * day).toISOString(),
    project: { _id: 'demo-proj-2', name: 'Client Portal Migration', owner: DEMO_USER._id },
    assignedTo: { _id: DEMO_USER._id, name: DEMO_USER.name, email: DEMO_USER.email },
    createdAt: '2026-12-18T10:15:00.000Z',
    activityLog: [
      { _id: 'log-6', action: 'Task Created', details: 'Assigned to Jordan Taylor', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-18T10:15:00.000Z' },
      { _id: 'log-7', action: 'Status Updated', details: 'Moved from To Do to In Progress', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-20T11:30:00.000Z' },
    ],
  },
  {
    _id: 'demo-task-5',
    title: 'Update customer onboarding documentation',
    description: 'Refresh screenshots and environment variable setup guide.',
    status: 'To Do',
    priority: 'Low',
    dueDate: new Date(now + 8 * day).toISOString(),
    project: { _id: 'demo-proj-2', name: 'Client Portal Migration', owner: DEMO_USER._id },
    assignedTo: DEMO_TEAMMATE,
    createdAt: '2026-12-19T15:00:00.000Z',
    activityLog: [
      { _id: 'log-8', action: 'Task Created', details: 'Assigned to Alex Morgan', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-19T15:00:00.000Z' },
    ],
  },
  {
    _id: 'demo-task-6',
    title: 'Archive legacy v1 webhook handlers',
    description: 'Remove deprecated routes after confirming zero traffic.',
    status: 'Done',
    priority: 'Low',
    dueDate: new Date(now - 1 * day).toISOString(),
    project: { _id: 'demo-proj-2', name: 'Client Portal Migration', owner: DEMO_USER._id },
    assignedTo: DEMO_TEAMMATE,
    createdAt: '2026-12-20T12:00:00.000Z',
    activityLog: [
      { _id: 'log-9', action: 'Task Created', details: 'Assigned to Alex Morgan', performedBy: { _id: DEMO_USER._id, name: DEMO_USER.name }, timestamp: '2026-12-20T12:00:00.000Z' },
      { _id: 'log-10', action: 'Task Submitted', details: 'Moved from In Progress to Done', performedBy: { _id: DEMO_TEAMMATE._id, name: DEMO_TEAMMATE.name }, timestamp: '2026-12-21T14:10:00.000Z' },
    ],
  },
];

export function getDemoUser() {
  return { ...demoUserState };
}

export function getDemoUsers(search = '') {
  const q = search.trim().toLowerCase();
  if (!q) return [...demoDirectory];
  return demoDirectory.filter(
    (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  );
}

export function createDemoEmployee(payload) {
  const email = payload.email.trim().toLowerCase();
  if (demoDirectory.some((u) => u.email === email)) {
    throw new Error('An employee with this email already exists.');
  }
  const created = {
    _id: `demo-user-${Date.now()}`,
    name: payload.name.trim(),
    email,
    company: demoUserState.company,
    role: payload.role === 'manager' ? 'manager' : 'employee',
    createdAt: new Date().toISOString(),
  };
  demoDirectory = [...demoDirectory, created];
  return created;
}

export function updateDemoProfile(payload) {
  demoUserState = {
    ...demoUserState,
    ...(payload.name ? { name: payload.name } : {}),
    ...(payload.email ? { email: payload.email } : {}),
  };
  return getDemoUser();
}

export function getDemoProjects() {
  return { projects: [...demoProjects], pagination: { page: 1, limit: 50, total: demoProjects.length, pages: 1 } };
}

export function getDemoProjectById(id) {
  return demoProjects.find((p) => p._id === id) || null;
}

export function createDemoProject(payload) {
  const selectedIds = Array.isArray(payload.members) ? payload.members : [];
  const memberObjects = demoDirectory.filter(
    (u) => u._id === demoUserState._id || selectedIds.includes(u._id)
  );
  const newProj = {
    _id: `demo-proj-${Date.now()}`,
    name: payload.name,
    description: payload.description || '',
    owner: { _id: demoUserState._id, name: demoUserState.name, email: demoUserState.email },
    members: memberObjects.map((m) => ({ _id: m._id, name: m.name, email: m.email })),
    createdAt: new Date().toISOString(),
  };
  demoProjects = [newProj, ...demoProjects];
  return newProj;
}

export function updateDemoProject(id, payload) {
  const selectedIds = Array.isArray(payload.members) ? payload.members : null;
  demoProjects = demoProjects.map((p) => {
    if (p._id !== id) return p;
    const ownerId = p.owner?._id || p.owner;
    const nextMembers = selectedIds
      ? demoDirectory
          .filter((u) => u._id === ownerId || selectedIds.includes(u._id))
          .map((m) => ({ _id: m._id, name: m.name, email: m.email }))
      : p.members;
    return {
      ...p,
      name: payload.name ?? p.name,
      description: payload.description ?? p.description,
      members: nextMembers,
    };
  });
  return getDemoProjectById(id);
}

export function deleteDemoProject(id) {
  demoProjects = demoProjects.filter((p) => p._id !== id);
  demoTasks = demoTasks.filter((t) => (t.project?._id || t.project) !== id);
  return { success: true };
}

export function getDemoTasks(params = {}) {
  let list = [...demoTasks];
  if (params.project) list = list.filter((t) => (t.project?._id || t.project) === params.project);
  if (params.status) list = list.filter((t) => t.status === params.status);
  if (params.priority) list = list.filter((t) => t.priority === params.priority);
  if (params.assignedTo) list = list.filter((t) => (t.assignedTo?._id || t.assignedTo) === params.assignedTo);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(q));
  }
  const sortBy = params.sortBy === 'dueDate' ? 'dueDate' : 'createdAt';
  const dir = params.order === 'asc' ? 1 : -1;
  list.sort((a, b) => {
    const da = a[sortBy] ? new Date(a[sortBy]).getTime() : 0;
    const db = b[sortBy] ? new Date(b[sortBy]).getTime() : 0;
    return (da - db) * dir;
  });
  return { tasks: list, pagination: { page: 1, limit: 100, total: list.length, pages: 1 } };
}

export function createDemoTask(payload) {
  const proj = getDemoProjectById(payload.project);
  const allMembers = proj?.members || [demoUserState, DEMO_TEAMMATE];
  const assignee = allMembers.find((m) => m._id === payload.assignedTo) || null;
  const newTask = {
    _id: `demo-task-${Date.now()}`,
    title: payload.title,
    description: payload.description || '',
    status: payload.status || 'To Do',
    priority: payload.priority || 'Medium',
    dueDate: payload.dueDate || null,
    project: proj ? { _id: proj._id, name: proj.name, owner: demoUserState._id } : { _id: payload.project, name: 'Project' },
    assignedTo: assignee,
    createdAt: new Date().toISOString(),
    activityLog: [
      {
        _id: `log-${Date.now()}`,
        action: 'Task Created',
        details: `Created "${payload.title}"${assignee ? ` (assigned to ${assignee.name})` : ''}`,
        performedBy: { _id: demoUserState._id, name: demoUserState.name },
        timestamp: new Date().toISOString(),
      },
    ],
  };
  demoTasks = [newTask, ...demoTasks];
  return newTask;
}

export function updateDemoTask(id, payload) {
  demoTasks = demoTasks.map((t) => {
    if (t._id !== id) return t;
    const proj = getDemoProjectById(t.project?._id || t.project);
    const allMembers = proj?.members || [demoUserState, DEMO_TEAMMATE];
    const assignee =
      payload.assignedTo === null
        ? null
        : payload.assignedTo
          ? allMembers.find((m) => m._id === payload.assignedTo) || t.assignedTo
          : t.assignedTo;
    const statusChanged = payload.status && payload.status !== t.status;
    const assigneeChanged = payload.assignedTo !== undefined && (t.assignedTo?._id || null) !== (assignee?._id || null);
    const nextLogs = [...(t.activityLog || [])];
    if (statusChanged) {
      nextLogs.push({
        _id: `log-${Date.now()}-st`,
        action: payload.status === 'Done' ? 'Task Submitted' : 'Status Updated',
        details: `Moved from ${t.status} to ${payload.status}`,
        performedBy: { _id: demoUserState._id, name: demoUserState.name },
        timestamp: new Date().toISOString(),
      });
    } else if (assigneeChanged) {
      nextLogs.push({
        _id: `log-${Date.now()}-as`,
        action: 'Task Reassigned',
        details: assignee ? `Assigned to ${assignee.name}` : 'Cleared assignee',
        performedBy: { _id: demoUserState._id, name: demoUserState.name },
        timestamp: new Date().toISOString(),
      });
    } else {
      nextLogs.push({
        _id: `log-${Date.now()}-ed`,
        action: 'Task Updated',
        details: 'Updated task details',
        performedBy: { _id: demoUserState._id, name: demoUserState.name },
        timestamp: new Date().toISOString(),
      });
    }
    return {
      ...t,
      ...payload,
      assignedTo: assignee,
      activityLog: nextLogs,
    };
  });
  return demoTasks.find((t) => t._id === id);
}

export function deleteDemoTask(id) {
  demoTasks = demoTasks.filter((t) => t._id !== id);
  return { success: true };
}
