import { Router } from 'express';
import { loginGov } from '../controllers/authController';

const router = Router();

router.post('/login', loginGov);

export default router;
