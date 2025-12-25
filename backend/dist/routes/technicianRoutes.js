"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
// Get technicians only - no admin permissions required
router.get('/', userController_1.getUsers);
exports.default = router;
//# sourceMappingURL=technicianRoutes.js.map