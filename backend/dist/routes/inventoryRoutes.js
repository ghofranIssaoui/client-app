"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const inventoryController_1 = require("../controllers/inventoryController");
const auth_1 = require("../middleware/auth");
const permissions_1 = require("../middleware/permissions");
const router = (0, express_1.Router)();
const createInventoryValidation = [
    (0, express_validator_1.body)('name').notEmpty().withMessage('Item name is required').trim(),
    (0, express_validator_1.body)('sku').notEmpty().withMessage('SKU is required').trim().isLength({ min: 3 }).withMessage('SKU must be at least 3 characters'),
    (0, express_validator_1.body)('category').isIn(['Parts', 'Supplies', 'Consumables', 'Accessories']).withMessage('Invalid category'),
    (0, express_validator_1.body)('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    (0, express_validator_1.body)('minStock').isInt({ min: 0 }).withMessage('Minimum stock must be a non-negative integer'),
    (0, express_validator_1.body)('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    (0, express_validator_1.body)('supplier').notEmpty().withMessage('Supplier is required').trim(),
];
const updateInventoryValidation = [
    (0, express_validator_1.body)('name').optional().notEmpty().withMessage('Item name cannot be empty').trim(),
    (0, express_validator_1.body)('category').optional().isIn(['Parts', 'Supplies', 'Consumables', 'Accessories']).withMessage('Invalid category'),
    (0, express_validator_1.body)('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    (0, express_validator_1.body)('minStock').optional().isInt({ min: 0 }).withMessage('Minimum stock must be a non-negative integer'),
    (0, express_validator_1.body)('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    (0, express_validator_1.body)('supplier').optional().notEmpty().withMessage('Supplier cannot be empty').trim(),
];
router.use(auth_1.authenticate);
router.get('/', (0, permissions_1.requirePermission)('canViewStock'), inventoryController_1.getInventory);
router.get('/stats', (0, permissions_1.requirePermission)('canViewStock'), inventoryController_1.getInventoryStats);
router.get('/low-stock', (0, permissions_1.requirePermission)('canReceiveStockAlerts'), inventoryController_1.getLowStockItems);
router.get('/:sku', (0, permissions_1.requirePermission)('canViewStock'), inventoryController_1.getInventoryItem);
router.post('/', (0, permissions_1.requirePermission)('canManageStock'), createInventoryValidation, inventoryController_1.createInventoryItem);
router.put('/:sku', (0, permissions_1.requirePermission)('canManageStock'), updateInventoryValidation, inventoryController_1.updateInventoryItem);
router.delete('/:sku', (0, permissions_1.requirePermission)('canManageStock'), inventoryController_1.deleteInventoryItem);
exports.default = router;
//# sourceMappingURL=inventoryRoutes.js.map