import { Router } from 'express';
import { body } from 'express-validator';
import {
  getInventory,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getLowStockItems,
  getInventoryStats,
} from '../controllers/inventoryController';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';

const router = Router();

const createInventoryValidation = [
  body('name').notEmpty().withMessage('Item name is required').trim(),
  body('sku').notEmpty().withMessage('SKU is required').trim().isLength({ min: 3 }).withMessage('SKU must be at least 3 characters'),
  body('category').isIn(['Parts', 'Supplies', 'Consumables', 'Accessories']).withMessage('Invalid category'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('minStock').isInt({ min: 0 }).withMessage('Minimum stock must be a non-negative integer'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('supplier').notEmpty().withMessage('Supplier is required').trim(),
];

const updateInventoryValidation = [
  body('name').optional().notEmpty().withMessage('Item name cannot be empty').trim(),
  body('category').optional().isIn(['Parts', 'Supplies', 'Consumables', 'Accessories']).withMessage('Invalid category'),
  body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('minStock').optional().isInt({ min: 0 }).withMessage('Minimum stock must be a non-negative integer'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('supplier').optional().notEmpty().withMessage('Supplier cannot be empty').trim(),
];

router.use(authenticate);

router.get('/', requirePermission('canViewStock'), getInventory);
router.get('/stats', requirePermission('canViewStock'), getInventoryStats);
router.get('/low-stock', requirePermission('canReceiveStockAlerts'), getLowStockItems);
router.get('/:sku', requirePermission('canViewStock'), getInventoryItem);
router.post('/', requirePermission('canManageStock'), createInventoryValidation, createInventoryItem);
router.put('/:sku', requirePermission('canManageStock'), updateInventoryValidation, updateInventoryItem);
router.delete('/:sku', requirePermission('canManageStock'), deleteInventoryItem);

export default router;
