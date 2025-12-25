import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { rolePermissions, UserRole } from '../types/user';
export declare const requirePermission: (permission: keyof (typeof rolePermissions)[UserRole]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const requireAnyPermission: (permissions: (keyof (typeof rolePermissions)[UserRole])[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=permissions.d.ts.map