import { Router } from 'express';
import { body } from 'express-validator';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Project name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Project name must be between 2 and 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('members').optional().isArray().withMessage('Members must be an array of user IDs'),
    body('members.*').optional().isMongoId().withMessage('Each member must be a valid user ID'),
  ],
  validate,
  createProject
);

router.get('/', getProjects);

router.get('/:id', validateObjectId('id'), getProjectById);

router.put(
  '/:id',
  validateObjectId('id'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Project name must be between 2 and 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('members').optional().isArray().withMessage('Members must be an array of user IDs'),
    body('members.*').optional().isMongoId().withMessage('Each member must be a valid user ID'),
  ],
  validate,
  updateProject
);

router.delete('/:id', validateObjectId('id'), deleteProject);

export default router;
