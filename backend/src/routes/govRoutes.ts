import { Router } from 'express';
import { receberEncaminhamento } from '../controllers/govController';

const router = Router();

// Rota POST /api/gov/encaminhamento
router.post('/encaminhamento', receberEncaminhamento);

export default router;
