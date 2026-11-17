import { Router } from 'express';
import { loginGov, loginProfissional } from '../controllers/authController';

const router = Router();

router.post('/login', loginGov);
router.post('/profissional', loginProfissional);

export default router;
