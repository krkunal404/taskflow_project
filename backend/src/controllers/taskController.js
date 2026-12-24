import { Project, Task } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { isProjectMember, isProjectOwner } from './projectController.js';

const STATUS_ORDER = { 'To Do': 0, 'In Progress': 1, Done: 2 };

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TASK_POPULATE = [
  { path: 'project', select: 'name owner' },
  { path: 'assignedTo', select: 'name email' },
  { path: 'createdBy', select: 'name email' },
  { path: 'activityLog.performedBy', select: 'name email' },
];

export function canManageProjectWork(project, user) {
  return isProjectOwner(project, user._id) || user.role === 'manager';
}

function sanitizeTaskForUser(taskDoc, project, user) {
  const obj = taskDoc.toJSON ? taskDoc.toJSON() : { ...taskDoc };
  if (!canManageProjectWork(project, user)) {
    delete obj.activityLog;
  }
  return obj;
}

/**
 * POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description = '', status, priority, dueDate = null, project: projectId, assignedTo = null } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (!canManageProjectWork(project, req.user)) {
    throw new AppError('Only the project manager or a manager can create and assign tasks', 403);
  }

  if (assignedTo && !isProjectMember(project, assignedTo)) {
    throw new AppError('Assigned user must be a member of the project', 400);
  }

  const task = await Task.create({
    title,
    description,
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    dueDate,
    project: project._id,
    assignedTo: assignedTo || null,
    createdBy: req.user._id,
    activityLog: [
      {
        action: 'Task Created',
        details: `Created "${title}"${assignedTo ? ' with assignee' : ''}`,
        performedBy: req.user._id,
      },
    ],
  });

  await task.populate(TASK_POPULATE);

  res.status(201).json({
    success: true,
    data: { task },
  });
});

/**
 * GET /api/tasks
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, assignedTo, project: projectId, sortBy = 'createdAt', order = 'desc' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const skip = (page - 1) * limit;

  const filter = {};

  if (projectId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }
    if (!isProjectMember(project, req.user._id)) {
      throw new AppError('Access denied to this project', 403);
    }
    filter.project = project._id;
  } else {
    const userProjects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    }).select('_id');
    filter.project = { $in: userProjects.map((p) => p._id) };
  }

  if (search && typeof search === 'string' && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (status) {
    filter.status = status;
  }
  if (priority) {
    filter.priority = priority;
  }
  if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  const allowedSortField = sortBy === 'dueDate' ? 'dueDate' : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [allowedSortField]: sortDirection, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate(TASK_POPULATE),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tasks: tasks.map((t) => sanitizeTaskForUser(t, t.project, req.user)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * GET /api/tasks/:id
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(TASK_POPULATE);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project._id || task.project);
  if (!project || !isProjectMember(project, req.user._id)) {
    throw new AppError('Access denied to this task', 403);
  }

  res.status(200).json({
    success: true,
    data: { task: sanitizeTaskForUser(task, project, req.user) },
  });
});

/**
 * PUT /api/tasks/:id
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project || !isProjectMember(project, req.user._id)) {
    throw new AppError('Access denied to this task', 403);
  }

  if (!canManageProjectWork(project, req.user)) {
    throw new AppError('Only the project manager or a manager can edit or reassign tasks', 403);
  }

  const { title, description, status, priority, dueDate, assignedTo } = req.body;
  const changes = [];

  if (assignedTo !== undefined && assignedTo !== null && assignedTo !== '') {
    if (!isProjectMember(project, assignedTo)) {
      throw new AppError('Assigned user must be a member of the project', 400);
    }
    if (String(task.assignedTo || '') !== String(assignedTo)) {
      changes.push('reassigned member');
    }
    task.assignedTo = assignedTo;
  } else if (assignedTo === null || assignedTo === '') {
    if (task.assignedTo) changes.push('cleared assignee');
    task.assignedTo = null;
  }

  if (typeof title === 'string' && title !== task.title) {
    task.title = title;
    changes.push('updated title');
  }
  if (typeof description === 'string' && description !== task.description) {
    task.description = description;
    changes.push('updated description');
  }
  if (status !== undefined && status !== task.status) {
    if ((STATUS_ORDER[status] ?? 0) < (STATUS_ORDER[task.status] ?? 0)) {
      throw new AppError(`Cannot move task backward from "${task.status}" to "${status}"`, 400);
    }
    changes.push(`status ${task.status} -> ${status}`);
    task.status = status;
  }
  if (priority !== undefined && priority !== task.priority) {
    changes.push(`priority ${task.priority} -> ${priority}`);
    task.priority = priority;
  }
  if (dueDate !== undefined) {
    task.dueDate = dueDate;
    changes.push('updated due date');
  }

  if (changes.length > 0) {
    task.activityLog.push({
      action: 'Task Updated',
      details: changes.join(', '),
      performedBy: req.user._id,
    });
  }

  await task.save();
  await task.populate(TASK_POPULATE);

  res.status(200).json({
    success: true,
    data: { task },
  });
});

/**
 * PATCH /api/tasks/:id/status
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project || !isProjectMember(project, req.user._id)) {
    throw new AppError('Access denied to this task', 403);
  }

  if ((STATUS_ORDER[req.body.status] ?? 0) < (STATUS_ORDER[task.status] ?? 0)) {
    throw new AppError(`Cannot move task backward from "${task.status}" to "${req.body.status}"`, 400);
  }

  const prevStatus = task.status;
  task.status = req.body.status;
  if (prevStatus !== req.body.status) {
    task.activityLog.push({
      action: req.body.status === 'Done' ? 'Task Submitted' : 'Status Updated',
      details: `Moved from ${prevStatus} to ${req.body.status}`,
      performedBy: req.user._id,
    });
  }

  await task.save();
  await task.populate(TASK_POPULATE);

  res.status(200).json({
    success: true,
    data: { task: sanitizeTaskForUser(task, project, req.user) },
  });
});

/**
 * DELETE /api/tasks/:id
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project || !isProjectMember(project, req.user._id)) {
    throw new AppError('Access denied to this task', 403);
  }

  if (!canManageProjectWork(project, req.user)) {
    throw new AppError('Only the project manager or a manager can delete tasks', 403);
  }

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});
