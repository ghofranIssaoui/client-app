import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCompanySettings,
  updateCompanySettings,
  getSystemSettings,
  updateSystemSettings,
} from '../controllers/settingsController';
import { authenticate, requirePermission } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Company settings routes
router.get('/company', requirePermission('canManageSettings'), getCompanySettings);
router.put('/company', 
  requirePermission('canManageSettings'),
  [
    body('companyName').optional().notEmpty().withMessage('Company name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('address').optional().notEmpty().withMessage('Address cannot be empty'),
    body('phone').optional().isMobilePhone('any').withMessage('Please provide a valid phone number'),
  ],
  updateCompanySettings
);

// System settings routes
router.get('/system', requirePermission('canManageSettings'), getSystemSettings);
router.put('/system',
  requirePermission('canManageSettings'),
  [
    body('autoBackup').optional().isBoolean(),
    body('emailNotifications').optional().isBoolean(),
    body('maintenanceMode').optional().isBoolean(),
    body('maxFileSize').optional().isInt({ min: 1, max: 100 }),
    body('sessionTimeout').optional().isInt({ min: 5, max: 1440 }),
  ],
  updateSystemSettings
);

export default router;
