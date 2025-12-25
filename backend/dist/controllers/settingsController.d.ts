import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const getCompanySettings: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateCompanySettings: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getSystemSettings: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateSystemSettings: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=settingsController.d.ts.map