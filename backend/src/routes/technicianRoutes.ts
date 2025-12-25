import { Router } from 'express';
import { getUsers } from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Get technicians only - no admin permissions required
router.get('/', getUsers);

export default router;
