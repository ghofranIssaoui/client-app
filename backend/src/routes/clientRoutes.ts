import { Router } from 'express';
import { body } from 'express-validator';
import {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
} from '../controllers/clientController';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';

const router = Router();

const createClientValidation = [
  body('name').notEmpty().withMessage('Client name is required').trim(),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('phone').optional().trim(),
  body('company').optional().trim(),
  body('address').optional().trim(),
  body('deviceType').optional().trim(),
  body('deviceBrand').optional().trim(),
  body('deviceModel').optional().trim(),
  body('serialNumber').optional().trim(),
  body('symptoms').optional().trim(),
];

const updateClientValidation = [
  body('name').optional().notEmpty().withMessage('Client name cannot be empty').trim(),
  body('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('phone').optional().trim(),
  body('company').optional().trim(),
  body('address').optional().trim(),
  body('deviceType').optional().trim(),
  body('deviceBrand').optional().trim(),
  body('deviceModel').optional().trim(),
  body('serialNumber').optional().trim(),
  body('symptoms').optional().trim(),
];

router.use(authenticate);

router.get('/', requirePermission('canViewAllClients'), getClients);
router.get('/:id', requirePermission('canViewAllClients'), getClient);
router.post('/', requirePermission('canManageClients'), createClientValidation, createClient);
router.put('/:id', requirePermission('canManageClients'), updateClientValidation, updateClient);
router.delete('/:id', requirePermission('canManageClients'), deleteClient);

export default router;
