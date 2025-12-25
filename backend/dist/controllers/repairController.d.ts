import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const getRepairs: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const assignRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const returnRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteRepair: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getRepairStats: (req: AuthRequest, res: Response) => Promise<void>;
export declare const completeRepair: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=repairController.d.ts.map