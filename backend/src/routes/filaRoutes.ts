import { Router } from 'express';
import { listarFila, aprovarConsulta, listarMinhasFilas } from '../controllers/filaController';

const router = Router();

// Rota GET /api/fila/paciente/:cpf (DEVE VIR PRIMEIRO)
router.get('/paciente/:cpf', listarMinhasFilas);

// Rota GET /api/fila/:sigla
router.get('/:sigla', listarFila);

// Rota POST /api/fila/:sigla/aprovar/:cpf
router.post('/:sigla/aprovar/:cpf', aprovarConsulta);

export default router;
