import { Router } from 'express';
import {
  loginGov,
  loginProfissional,
  alterarSenhaProfissional,
} from '../controllers/authController';

const router = Router();

router.post('/login', loginGov);
router.post('/profissional', loginProfissional);
router.post('/alterar-senha', alterarSenhaProfissional);

export default router;
