import { Project, Task } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { isProjectMember } from './projectController.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TASK_POPULATE = [
  { path: 'project', select: 'name owner' },
  { path: 'assignedTo', select: 'name email' },
  { path: 'createdBy', select: 'name email' },
];

/**
 * POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description = '', status, priority, dueDate = null, project: projectId, assignedTo = null } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (!isProjectMember(project, req.user._id)) {
    throw new AppError('You are not a member of this project', 403);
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
      tasks,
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
    data: { task },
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

  const { title, description, status, priority, dueDate, assignedTo } = req.body;

  if (assignedTo !== undefined && assignedTo !== null && assignedTo !== '') {
    if (!isProjectMember(project, assignedTo)) {
      throw new AppError('Assigned user must be a member of the project', 400);
    }
    task.assignedTo = assignedTo;
  } else if (assignedTo === null || assignedTo === '') {
    task.assignedTo = null;
  }

  if (typeof title === 'string') task.title = title;
  if (typeof description === 'string') task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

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

  task.status = req.body.status;
  await task.save();
  await task.populate(TASK_POPULATE);

  res.status(200).json({
    success: true,
    data: { task },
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

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});
