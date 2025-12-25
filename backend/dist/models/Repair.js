"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RepairStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var RepairStatus;
(function (RepairStatus) {
    RepairStatus["DEPOSITED"] = "deposited";
    RepairStatus["IN_PROGRESS"] = "in-progress";
    RepairStatus["COMPLETED"] = "completed";
    RepairStatus["RETURNED"] = "returned";
})(RepairStatus || (exports.RepairStatus = RepairStatus = {}));
const RepairSchema = new mongoose_1.Schema({
    repairId: {
        type: String,
        required: [true, 'Repair ID is required'],
        unique: true,
        trim: true,
    },
    clientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Client',
        required: [true, 'Client is required'],
    },
    device: {
        type: String,
        required: [true, 'Device is required'],
        trim: true,
    },
    issue: {
        type: String,
        required: [true, 'Issue description is required'],
        trim: true,
    },
    status: {
        type: String,
        enum: Object.values(RepairStatus),
        default: RepairStatus.DEPOSITED,
    },
    depositedAt: {
        type: Date,
        required: [true, 'Deposit date is required'],
        default: Date.now,
    },
    estimatedCompletion: {
        type: Date,
    },
    actualCompletion: {
        type: Date,
    },
    assignedTo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
    },
    parts: [{
            name: { type: String, trim: true },
            quantity: { type: Number, min: 1 },
            sku: { type: String, trim: true }
        }],
    diagnosis: {
        type: String,
        trim: true,
    },
    finalDiagnosis: {
        type: String,
        trim: true,
    },
    repairDuration: {
        type: Number,
        min: 0,
    },
    hourlyRate: {
        type: Number,
        min: 0,
        default: 40, // Default hourly rate in Dt
    },
    laborCost: {
        type: Number,
        min: 0,
    },
    partsUsed: [{
            name: { type: String, trim: true, required: true },
            quantity: { type: Number, min: 1, required: true },
            sku: { type: String, trim: true, required: true },
            price: { type: Number, min: 0, required: true }
        }],
    notes: {
        type: String,
        trim: true,
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Created by is required'],
    },
}, {
    timestamps: true,
});
RepairSchema.pre('save', function () {
    if (this.isModified('status') && this.status === RepairStatus.COMPLETED) {
        this.actualCompletion = new Date();
    }
});
RepairSchema.index({ repairId: 1 });
RepairSchema.index({ clientId: 1, status: 1 });
RepairSchema.index({ assignedTo: 1, status: 1 });
RepairSchema.index({ status: 1, depositedAt: -1 });
exports.default = mongoose_1.default.model('Repair', RepairSchema);
//# sourceMappingURL=Repair.js.map