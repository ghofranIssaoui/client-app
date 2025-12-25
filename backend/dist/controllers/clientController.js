"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteClient = exports.updateClient = exports.createClient = exports.getClient = exports.getClients = void 0;
const Client_1 = __importDefault(require("../models/Client"));
const express_validator_1 = require("express-validator");
const getClients = async (req, res) => {
    try {
        const clients = await Client_1.default.find().sort({ createdAt: -1 });
        res.status(200).json(clients);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching clients', error });
    }
};
exports.getClients = getClients;
const getClient = async (req, res) => {
    try {
        const client = await Client_1.default.findById(req.params.id);
        if (!client) {
            res.status(404).json({ message: 'Client not found' });
            return;
        }
        res.status(200).json(client);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching client', error });
    }
};
exports.getClient = getClient;
const createClient = async (req, res) => {
    try {
        console.log('Received client creation request:', req.body);
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            console.log('Validation errors:', errors.array());
            res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
            return;
        }
        console.log('Creating client with data:', req.body);
        const client = new Client_1.default(req.body);
        const savedClient = await client.save();
        console.log('Client created successfully:', savedClient);
        res.status(201).json(savedClient);
    }
    catch (error) {
        console.error('Client creation error in controller:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            code: error.code,
            errors: error.errors
        });
        // Handle duplicate email error specifically
        if (error.code === 11000 && error.keyPattern?.email) {
            res.status(400).json({
                message: 'A client with this email already exists',
                error: 'Email already registered',
                field: 'email'
            });
            return;
        }
        res.status(400).json({ message: 'Error creating client', error: error.message });
    }
};
exports.createClient = createClient;
const updateClient = async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
            return;
        }
        const client = await Client_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!client) {
            res.status(404).json({ message: 'Client not found' });
            return;
        }
        res.status(200).json(client);
    }
    catch (error) {
        console.error('Client update error:', error);
        res.status(400).json({ message: 'Error updating client', error });
    }
};
exports.updateClient = updateClient;
const deleteClient = async (req, res) => {
    try {
        const client = await Client_1.default.findByIdAndDelete(req.params.id);
        if (!client) {
            res.status(404).json({ message: 'Client not found' });
            return;
        }
        res.status(200).json({ message: 'Client deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting client', error });
    }
};
exports.deleteClient = deleteClient;
//# sourceMappingURL=clientController.js.map