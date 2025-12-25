import { Request, Response } from 'express';
import Inventory, { IInventory } from '../models/Inventory';
import { AuthRequest } from '../middleware/auth';

export const getInventory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const inventory: IInventory[] = await Inventory.find().sort({ name: 1 });
    res.status(200).json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory', error });
  }
};

export const getInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item: IInventory | null = await Inventory.findOne({ sku: req.params.sku });
    
    if (!item) {
      res.status(404).json({ message: 'Inventory item not found' });
      return;
    }
    
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory item', error });
  }
};

export const createInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item = new Inventory(req.body);
    const savedItem: IInventory = await item.save();
    res.status(201).json(savedItem);
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'SKU already exists' });
    } else {
      res.status(400).json({ message: 'Error creating inventory item', error });
    }
  }
};

export const updateInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item: IInventory | null = await Inventory.findOneAndUpdate(
      { sku: req.params.sku },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!item) {
      res.status(404).json({ message: 'Inventory item not found' });
      return;
    }
    
    res.status(200).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error updating inventory item', error });
  }
};

export const deleteInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item: IInventory | null = await Inventory.findOneAndDelete({ sku: req.params.sku });
    
    if (!item) {
      res.status(404).json({ message: 'Inventory item not found' });
      return;
    }
    
    res.status(200).json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting inventory item', error });
  }
};

export const getLowStockItems = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lowStockItems: IInventory[] = await Inventory.find({
      $expr: { $lte: ['$quantity', '$minStock'] }
    }).sort({ quantity: 1 });
    
    res.status(200).json(lowStockItems);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching low stock items', error });
  }
};

export const getInventoryStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Inventory.aggregate([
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

    const lowStockCount = await Inventory.countDocuments({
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
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory stats', error });
  }
};
