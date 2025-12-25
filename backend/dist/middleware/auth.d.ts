import { Request, Response, NextFunction } from 'express';
export interface AuthUser {
    _id: string;
    userId: string;
    email: string;
    role: string;
}
export interface AuthRequest extends Request {
    user?: AuthUser;
}
export declare const authenticate: (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const requireRole: (roles: string | string[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
export declare const requirePermission: (permission: string) => (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map