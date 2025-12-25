import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const getInventory: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getInventoryItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createInventoryItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateInventoryItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteInventoryItem: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getLowStockItems: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getInventoryStats: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=inventoryController.d.ts.map