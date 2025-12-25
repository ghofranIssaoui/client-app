import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { rolePermissions, UserRole } from '../types/user';

export const requirePermission = (permission: keyof typeof rolePermissions[UserRole]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Access denied. User not authenticated.' });
      return;
    }

    // Convert role to match enum format (enum values are lowercase)
    const userRoleStr = req.user.role.toLowerCase();
    const userRole = userRoleStr as UserRole;
    
    // Validate that the role exists in the enum
    if (!Object.values(UserRole).includes(userRole)) {
      console.error(`Invalid role: ${userRoleStr}`);
      console.error('Available roles:', Object.values(UserRole));
      res.status(403).json({ 
        message: 'Access denied. Invalid user role.',
        role: userRoleStr,
        availableRoles: Object.values(UserRole)
      });
      return;
    }

    const permissions = rolePermissions[userRole];

    if (!permissions) {
      console.error(`No permissions found for role: ${userRole}`);
      console.error('Available roles:', Object.keys(UserRole));
      console.error('Available permissions:', Object.keys(rolePermissions));
      res.status(403).json({ 
        message: 'Access denied. Invalid user role.',
        role: userRole,
        availableRoles: Object.values(UserRole)
      });
      return;
    }

    if (!permissions[permission]) {
      res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.',
        role: userRole,
        permission: permission,
        hasPermission: permissions[permission]
      });
      return;
    }

    next();
  };
};

export const requireAnyPermission = (permissions: (keyof typeof rolePermissions[UserRole])[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Access denied. User not authenticated.' });
      return;
    }

    // Convert role to match enum format (enum values are lowercase)
    const userRoleStr = req.user.role.toLowerCase();
    const userRole = userRoleStr as UserRole;
    
    // Validate that the role exists in the enum
    if (!Object.values(UserRole).includes(userRole)) {
      console.error(`Invalid role: ${userRoleStr}`);
      res.status(403).json({ 
        message: 'Access denied. Invalid user role.',
        role: userRoleStr,
        availableRoles: Object.values(UserRole)
      });
      return;
    }

    const userPermissions = rolePermissions[userRole];

    if (!userPermissions) {
      console.error(`No permissions found for role: ${userRole}`);
      res.status(403).json({ 
        message: 'Access denied. Invalid user role.',
        role: userRole,
        availableRoles: Object.values(UserRole)
      });
      return;
    }

    const hasPermission = permissions.some(permission => userPermissions[permission]);

    if (!hasPermission) {
      res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.',
        role: userRole,
        requiredPermissions: permissions,
        userPermissions: userPermissions
      });
      return;
    }

    next();
  };
};
