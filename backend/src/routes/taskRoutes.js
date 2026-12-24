import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import validateObjectId from '../middleware/validateObjectId.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/index.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Task title is required')
      .isLength({ min: 2, max: 150 })
      .withMessage('Task title must be between 2 and 150 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters'),
    body('status').optional().isIn(TASK_STATUSES).withMessage('Invalid task status'),
    body('priority').optional().isIn(TASK_PRIORITIES).withMessage('Invalid task priority'),
    body('dueDate').optional({ values: 'null' }).isISO8601().withMessage('dueDate must be a valid ISO date'),
    body('project').notEmpty().withMessage('Project ID is required').isMongoId().withMessage('Invalid project ID'),
    body('assignedTo').optional({ values: 'null' }).isMongoId().withMessage('Invalid assignedTo user ID'),
  ],
  validate,
  createTask
);

router.get(
  '/',
  [
    query('status').optional().isIn(TASK_STATUSES).withMessage('Invalid status filter'),
    query('priority').optional().isIn(TASK_PRIORITIES).withMessage('Invalid priority filter'),
    query('project').optional().isMongoId().withMessage('Invalid project ID filter'),
    query('assignedTo').optional().isMongoId().withMessage('Invalid assignedTo ID filter'),
    query('sortBy').optional().isIn(['createdAt', 'dueDate']).withMessage('Invalid sortBy field'),
    query('order').optional().isIn(['asc', 'desc']).withMessage('Invalid sort order'),
  ],
  validate,
  getTasks
);

router.get('/:id', validateObjectId('id'), getTaskById);

router.put(
  '/:id',
  validateObjectId('id'),
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 2, max: 150 })
      .withMessage('Task title must be between 2 and 150 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters'),
    body('status').optional().isIn(TASK_STATUSES).withMessage('Invalid task status'),
    body('priority').optional().isIn(TASK_PRIORITIES).withMessage('Invalid task priority'),
    body('dueDate').optional({ values: 'null' }).isISO8601().withMessage('dueDate must be a valid ISO date'),
    body('assignedTo').optional({ values: 'null' }).isMongoId().withMessage('Invalid assignedTo user ID'),
  ],
  validate,
  updateTask
);

router.patch(
  '/:id/status',
  validateObjectId('id'),
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(TASK_STATUSES)
      .withMessage('Invalid task status'),
  ],
  validate,
  updateTaskStatus
);

router.delete('/:id', validateObjectId('id'), deleteTask);

export default router;
