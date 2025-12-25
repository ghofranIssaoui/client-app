"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rolePermissions = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "admin";
    UserRole["RSC"] = "rsc";
    UserRole["CUSTOMER_SERVICE_MANAGER"] = "customer_service_manager";
    UserRole["TECHNICIAN"] = "technician";
    UserRole["RESPONSABLE"] = "responsable";
})(UserRole || (exports.UserRole = UserRole = {}));
exports.rolePermissions = {
    [UserRole.ADMIN]: {
        // User Management - Full access
        canManageUsers: true,
        // Client Management - Full access
        canManageClients: true,
        canViewAllClients: true,
        // Repair/Ticket Management - Full access
        canCreateTickets: true,
        canManageTickets: true,
        canViewAllTickets: true,
        canAssignTickets: true,
        canCloseTickets: true,
        canViewTicketHistory: true,
        // Technical Management - Full access
        canUpdateTechnicalInfo: true,
        canManageRepairStatus: true,
        // Invoicing - Full access
        canGenerateInvoices: true,
        // Stock Management - View and manage
        canViewStock: true,
        canManageStock: true,
        canReceiveStockAlerts: false, // Admin doesn't need stock alerts
        // System Management
        canManageSystemSettings: true,
        canViewSystemLogs: true,
    },
    [UserRole.RSC]: {
        // User Management - No access
        canManageUsers: false,
        // Client Management - Full access
        canManageClients: true,
        canViewAllClients: true,
        // Repair/Ticket Management - Create and update basic info, change status
        canCreateTickets: true,
        canManageTickets: true,
        canViewAllTickets: true,
        canAssignTickets: true,
        canCloseTickets: true,
        canViewTicketHistory: true,
        // Technical Management - No access
        canUpdateTechnicalInfo: false,
        canManageRepairStatus: false,
        // Invoicing - No access
        canGenerateInvoices: false,
        // Stock Management - View only
        canViewStock: true,
        canManageStock: false,
        canReceiveStockAlerts: false,
        // System Management - No access
        canManageSystemSettings: false,
        canViewSystemLogs: false,
    },
    [UserRole.CUSTOMER_SERVICE_MANAGER]: {
        // User Management - No access
        canManageUsers: false,
        // Client Management - No direct access
        canManageClients: false,
        canViewAllClients: false,
        // Repair/Ticket Management - View access only
        canCreateTickets: false,
        canManageTickets: false,
        canViewAllTickets: true,
        canAssignTickets: false,
        canCloseTickets: false,
        canViewTicketHistory: false,
        // Technical Management - No access
        canUpdateTechnicalInfo: false,
        canManageRepairStatus: false,
        // Invoicing - Generate and manage
        canGenerateInvoices: true,
        // Stock Management - View and manage
        canViewStock: true,
        canManageStock: true,
        canReceiveStockAlerts: true,
        // System Management - No access
        canManageSystemSettings: false,
        canViewSystemLogs: false,
    },
    [UserRole.TECHNICIAN]: {
        // User Management - No access
        canManageUsers: false,
        // Client Management - No access
        canManageClients: false,
        canViewAllClients: false,
        // Repair/Ticket Management - Update repairs (diagnosis, parts, duration, status)
        canCreateTickets: false,
        canManageTickets: true,
        canViewAllTickets: true,
        canAssignTickets: false,
        canCloseTickets: true,
        canViewTicketHistory: false,
        // Technical Management - Full access
        canUpdateTechnicalInfo: true,
        canManageRepairStatus: true,
        // Invoicing - Can generate invoices
        canGenerateInvoices: true,
        // Stock Management - Full access
        canViewStock: true,
        canManageStock: true,
        canReceiveStockAlerts: false,
        // System Management - No access
        canManageSystemSettings: false,
        canViewSystemLogs: false,
    },
    [UserRole.RESPONSABLE]: {
        // User Management - No access
        canManageUsers: false,
        // Client Management - Full access (similar to RSC)
        canManageClients: true,
        canViewAllClients: true,
        // Repair/Ticket Management - Full access (similar to RSC)
        canCreateTickets: true,
        canManageTickets: true,
        canViewAllTickets: true,
        canAssignTickets: true,
        canCloseTickets: true,
        canViewTicketHistory: true,
        // Technical Management - No access
        canUpdateTechnicalInfo: false,
        canManageRepairStatus: false,
        // Invoicing - View and generate invoices
        canGenerateInvoices: true,
        // Stock Management - Full access
        canViewStock: true,
        canManageStock: true,
        canReceiveStockAlerts: true,
        // System Management - No access
        canManageSystemSettings: false,
        canViewSystemLogs: false,
    },
};
//# sourceMappingURL=user.js.map