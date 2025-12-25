import { Router } from 'express';
import { body } from 'express-validator';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
} from '../controllers/userController';
import { authenticate, requireRole } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';
import { UserRole } from '../types/user';

const router = Router();

const createUserValidation = [
  body('username')
    .isLength({ min: 3 })
    .withMessage('Username must be at least 3 characters long')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName').notEmpty().withMessage('First name is required').trim(),
  body('lastName').notEmpty().withMessage('Last name is required').trim(),
  body('role').optional().isIn(['admin', 'rsc', 'responsable', 'technician']),
];

const updateUserValidation = [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty').trim(),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty').trim(),
  body('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('role').optional().isIn(['admin', 'rsc', 'responsable', 'technician']),
  body('isActive').optional().isBoolean(),
];

router.use(authenticate);

router.get('/', requirePermission('canManageUsers'), getUsers);
router.get('/:id', requirePermission('canManageUsers'), getUser);
router.post('/', requirePermission('canManageUsers'), createUserValidation, createUser);
router.put('/:id', requirePermission('canManageUsers'), updateUserValidation, updateUser);
router.delete('/:id', requirePermission('canManageUsers'), deleteUser);
router.patch('/:id/toggle-status', requirePermission('canManageUsers'), toggleUserStatus);

export default router;
