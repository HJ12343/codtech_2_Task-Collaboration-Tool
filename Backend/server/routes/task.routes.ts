import { Router } from 'express';
import { createTask, getTasks, getTaskById, updateTask, deleteTask, createComment } from '../controllers/task.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', getTasks);
router.get('/:id', authenticateToken, getTaskById);

router.post('/', authenticateToken, createTask);
router.put('/:id', authenticateToken, updateTask);
router.delete('/:id', authenticateToken, deleteTask);

router.post('/:id/comments', authenticateToken, createComment);

export default router;
