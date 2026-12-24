import { Project, Task, User } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export function isProjectOwner(project, userId) {
  const uid = String(userId);
  const ownerId = project.owner?._id ? String(project.owner._id) : String(project.owner);
  return ownerId === uid;
}

export function isProjectMember(project, userId) {
  if (isProjectOwner(project, userId)) {
    return true;
  }
  const uid = String(userId);
  return (project.members || []).some((m) => {
    const memberId = m?._id ? String(m._id) : String(m);
    return memberId === uid;
  });
}

async function resolveValidMembers(memberInputs = [], company = null) {
  if (!Array.isArray(memberInputs) || memberInputs.length === 0) {
    return [];
  }

  const uniqueIds = [...new Set(memberInputs.map((id) => String(id)))];
  const query = {
    _id: { $in: uniqueIds },
    ...(company ? { company } : {}),
  };
  const users = await User.find(query).select('_id');
  if (users.length !== uniqueIds.length) {
    throw new AppError('One or more project members do not exist in your company', 400);
  }

  return users.map((u) => u._id);
}

/**
 * POST /api/projects
 */
export const createProject = asyncHandler(async (req, res) => {
  if (req.user.role !== 'manager') {
    throw new AppError('Only managers can create projects', 403);
  }

  const { name, description = '', members = [] } = req.body;
  const validMemberIds = await resolveValidMembers(members, req.user.company);

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
    members: validMemberIds,
  });

  await project.populate([
    { path: 'owner', select: 'name email' },
    { path: 'members', select: 'name email' },
  ]);

  res.status(201).json({
    success: true,
    data: { project },
  });
});

/**
 * GET /api/projects
 */
export const getProjects = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = {
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  };

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name email')
      .populate('members', 'name email'),
    Project.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      projects,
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
 * GET /api/projects/:id
 */
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email')
    .populate('members', 'name email');

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (!isProjectMember(project, req.user._id)) {
    throw new AppError('Access denied to this project', 403);
  }

  res.status(200).json({
    success: true,
    data: { project },
  });
});

/**
 * PUT /api/projects/:id
 */
export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (!isProjectOwner(project, req.user._id)) {
    throw new AppError('Only the project owner can update this project', 403);
  }

  const { name, description, members } = req.body;

  if (typeof name === 'string') {
    project.name = name;
  }
  if (typeof description === 'string') {
    project.description = description;
  }
  if (Array.isArray(members)) {
    project.members = await resolveValidMembers(members, req.user.company);
  }

  await project.save();
  await project.populate([
    { path: 'owner', select: 'name email' },
    { path: 'members', select: 'name email' },
  ]);

  res.status(200).json({
    success: true,
    data: { project },
  });
});

/**
 * DELETE /api/projects/:id
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (!isProjectOwner(project, req.user._id)) {
    throw new AppError('Only the project owner can delete this project', 403);
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Project and its tasks deleted successfully',
  });
});
