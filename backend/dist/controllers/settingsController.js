"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSystemSettings = exports.getSystemSettings = exports.updateCompanySettings = exports.getCompanySettings = void 0;
const express_validator_1 = require("express-validator");
// In-memory storage for settings (in production, these would be stored in database)
let companySettings = {
    companyName: "RepAppBuro",
    email: "contact@repappburo.fr",
    address: "123 Avenue Paris, Paris",
    phone: "+33 1 23 45 67 89"
};
let systemSettings = {
    autoBackup: true,
    emailNotifications: true,
    maintenanceMode: false,
    maxFileSize: 10,
    sessionTimeout: 30
};
const getCompanySettings = async (req, res) => {
    try {
        res.status(200).json(companySettings);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching company settings', error });
    }
};
exports.getCompanySettings = getCompanySettings;
const updateCompanySettings = async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
            return;
        }
        const { companyName, email, address, phone } = req.body;
        // Update company settings
        companySettings = {
            companyName: companyName || companySettings.companyName,
            email: email || companySettings.email,
            address: address || companySettings.address,
            phone: phone || companySettings.phone
        };
        res.status(200).json({
            message: 'Company settings updated successfully',
            settings: companySettings
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating company settings', error });
    }
};
exports.updateCompanySettings = updateCompanySettings;
const getSystemSettings = async (req, res) => {
    try {
        res.status(200).json(systemSettings);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching system settings', error });
    }
};
exports.getSystemSettings = getSystemSettings;
const updateSystemSettings = async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
            return;
        }
        const { autoBackup, emailNotifications, maintenanceMode, maxFileSize, sessionTimeout } = req.body;
        // Update system settings
        systemSettings = {
            autoBackup: autoBackup !== undefined ? autoBackup : systemSettings.autoBackup,
            emailNotifications: emailNotifications !== undefined ? emailNotifications : systemSettings.emailNotifications,
            maintenanceMode: maintenanceMode !== undefined ? maintenanceMode : systemSettings.maintenanceMode,
            maxFileSize: maxFileSize !== undefined ? maxFileSize : systemSettings.maxFileSize,
            sessionTimeout: sessionTimeout !== undefined ? sessionTimeout : systemSettings.sessionTimeout
        };
        res.status(200).json({
            message: 'System settings updated successfully',
            settings: systemSettings
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating system settings', error });
    }
};
exports.updateSystemSettings = updateSystemSettings;
//# sourceMappingURL=settingsController.js.map