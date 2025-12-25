"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAnyPermission = exports.requirePermission = void 0;
const user_1 = require("../types/user");
const requirePermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ message: 'Access denied. User not authenticated.' });
            return;
        }
        // Convert role to match enum format (enum values are lowercase)
        const userRoleStr = req.user.role.toLowerCase();
        const userRole = userRoleStr;
        // Validate that the role exists in the enum
        if (!Object.values(user_1.UserRole).includes(userRole)) {
            console.error(`Invalid role: ${userRoleStr}`);
            console.error('Available roles:', Object.values(user_1.UserRole));
            res.status(403).json({
                message: 'Access denied. Invalid user role.',
                role: userRoleStr,
                availableRoles: Object.values(user_1.UserRole)
            });
            return;
        }
        const permissions = user_1.rolePermissions[userRole];
        if (!permissions) {
            console.error(`No permissions found for role: ${userRole}`);
            console.error('Available roles:', Object.keys(user_1.UserRole));
            console.error('Available permissions:', Object.keys(user_1.rolePermissions));
            res.status(403).json({
                message: 'Access denied. Invalid user role.',
                role: userRole,
                availableRoles: Object.values(user_1.UserRole)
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
exports.requirePermission = requirePermission;
const requireAnyPermission = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ message: 'Access denied. User not authenticated.' });
            return;
        }
        // Convert role to match enum format (enum values are lowercase)
        const userRoleStr = req.user.role.toLowerCase();
        const userRole = userRoleStr;
        // Validate that the role exists in the enum
        if (!Object.values(user_1.UserRole).includes(userRole)) {
            console.error(`Invalid role: ${userRoleStr}`);
            res.status(403).json({
                message: 'Access denied. Invalid user role.',
                role: userRoleStr,
                availableRoles: Object.values(user_1.UserRole)
            });
            return;
        }
        const userPermissions = user_1.rolePermissions[userRole];
        if (!userPermissions) {
            console.error(`No permissions found for role: ${userRole}`);
            res.status(403).json({
                message: 'Access denied. Invalid user role.',
                role: userRole,
                availableRoles: Object.values(user_1.UserRole)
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
exports.requireAnyPermission = requireAnyPermission;
//# sourceMappingURL=permissions.js.map