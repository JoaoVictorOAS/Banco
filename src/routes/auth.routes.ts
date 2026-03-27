import { Router } from 'express';
import { login } from '../controllers/authController';

const router = Router();

// Rota pública de login
router.post('/login', login);

export { router as authRoutes };
