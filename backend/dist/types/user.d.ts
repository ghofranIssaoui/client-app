export declare enum UserRole {
    ADMIN = "admin",
    RSC = "rsc",
    CUSTOMER_SERVICE_MANAGER = "customer_service_manager",
    TECHNICIAN = "technician",
    RESPONSABLE = "responsable"
}
export interface IUserPermissions {
    canManageClients: boolean;
    canViewAllClients: boolean;
    canCreateTickets: boolean;
    canManageTickets: boolean;
    canViewAllTickets: boolean;
    canAssignTickets: boolean;
    canCloseTickets: boolean;
    canViewTicketHistory: boolean;
    canUpdateTechnicalInfo: boolean;
    canManageRepairStatus: boolean;
    canViewStock: boolean;
    canManageStock: boolean;
    canReceiveStockAlerts: boolean;
    canGenerateInvoices: boolean;
    canManageUsers: boolean;
    canManageSystemSettings: boolean;
    canViewSystemLogs: boolean;
}
export declare const rolePermissions: Record<UserRole, IUserPermissions>;
//# sourceMappingURL=user.d.ts.map