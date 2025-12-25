"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInventoryStats = exports.getLowStockItems = exports.deleteInventoryItem = exports.updateInventoryItem = exports.createInventoryItem = exports.getInventoryItem = exports.getInventory = void 0;
const Inventory_1 = __importDefault(require("../models/Inventory"));
const getInventory = async (req, res) => {
    try {
        const inventory = await Inventory_1.default.find().sort({ name: 1 });
        res.status(200).json(inventory);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching inventory', error });
    }
};
exports.getInventory = getInventory;
const getInventoryItem = async (req, res) => {
    try {
        const item = await Inventory_1.default.findOne({ sku: req.params.sku });
        if (!item) {
            res.status(404).json({ message: 'Inventory item not found' });
            return;
        }
        res.status(200).json(item);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching inventory item', error });
    }
};
exports.getInventoryItem = getInventoryItem;
const createInventoryItem = async (req, res) => {
    try {
        const item = new Inventory_1.default(req.body);
        const savedItem = await item.save();
        res.status(201).json(savedItem);
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ message: 'SKU already exists' });
        }
        else {
            res.status(400).json({ message: 'Error creating inventory item', error });
        }
    }
};
exports.createInventoryItem = createInventoryItem;
const updateInventoryItem = async (req, res) => {
    try {
        const item = await Inventory_1.default.findOneAndUpdate({ sku: req.params.sku }, req.body, { new: true, runValidators: true });
        if (!item) {
            res.status(404).json({ message: 'Inventory item not found' });
            return;
        }
        res.status(200).json(item);
    }
    catch (error) {
        res.status(400).json({ message: 'Error updating inventory item', error });
    }
};
exports.updateInventoryItem = updateInventoryItem;
const deleteInventoryItem = async (req, res) => {
    try {
        const item = await Inventory_1.default.findOneAndDelete({ sku: req.params.sku });
        if (!item) {
            res.status(404).json({ message: 'Inventory item not found' });
            return;
        }
        res.status(200).json({ message: 'Inventory item deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting inventory item', error });
    }
};
exports.deleteInventoryItem = deleteInventoryItem;
const getLowStockItems = async (req, res) => {
    try {
        const lowStockItems = await Inventory_1.default.find({
            $expr: { $lte: ['$quantity', '$minStock'] }
        }).sort({ quantity: 1 });
        res.status(200).json(lowStockItems);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching low stock items', error });
    }
};
exports.getLowStockItems = getLowStockItems;
const getInventoryStats = async (req, res) => {
    try {
        const stats = await Inventory_1.default.aggregate([
            {
                $group: {
                    _id: null,
                    totalItems: { $sum: '$quantity' },
                    totalValue: { $sum: { $multiply: ['$quantity', '$price'] } },
                    uniqueItems: { $addToSet: '$name' },
                    avgUnitPrice: { $avg: '$price' },
                }
            },
            {
                $project: {
                    totalItems: 1,
                    totalValue: 1,
                    uniqueItemsCount: { $size: '$uniqueItems' },
                    avgUnitPrice: { $round: ['$avgUnitPrice', 2] },
                }
            }
        ]);
        const lowStockCount = await Inventory_1.default.countDocuments({
            $expr: { $lte: ['$quantity', '$minStock'] }
        });
        const result = stats[0] || {
            totalItems: 0,
            totalValue: 0,
            uniqueItemsCount: 0,
            avgUnitPrice: 0,
        };
        res.status(200).json({
            ...result,
            lowStockAlerts: lowStockCount,
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching inventory stats', error });
    }
};
exports.getInventoryStats = getInventoryStats;
//# sourceMappingURL=inventoryController.js.map