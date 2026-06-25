import { Router } from 'express';
import { register, login, me, getUsers } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);

router.get('/me', authenticateToken, me);
router.get('/users', authenticateToken, getUsers);

export default router;
