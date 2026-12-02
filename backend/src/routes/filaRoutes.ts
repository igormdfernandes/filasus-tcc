import { Router } from 'express';
import {
  listarFila,
  aprovarLoteMes,
  adicionarSolicitacao,
  listarMinhasFilas,
  confirmarPresenca,
  cancelarSolicitacao,
  listarCancelamentos,
  analisarCancelamentos,
} from '../controllers/filaController';

const router = Router();

// Rota POST /api/fila/adicionar (Entrada no Posto)
router.post('/adicionar', adicionarSolicitacao);

// Rota GET /api/fila/cancelamentos/analise (Análise regional proporcional - DEVE VIR ANTES DE /:sigla)
router.get('/cancelamentos/analise', analisarCancelamentos);

// Rota GET /api/fila/cancelamentos (Auditoria RBAC - DEVE VIR ANTES DE /:sigla)
router.get('/cancelamentos', listarCancelamentos);

// Rota GET /api/fila/paciente/:cpf (DEVE VIR ANTES DE /:sigla)
router.get('/paciente/:cpf', listarMinhasFilas);

// Rota POST /api/fila/:id/confirmar-presenca (Confirmação de presença no agendamento)
router.post('/:id/confirmar-presenca', confirmarPresenca);

// Rota POST /api/fila/:id/cancelar (Cancelamento pelo paciente)
router.post('/:id/cancelar', cancelarSolicitacao);

// Rota GET /api/fila/:sigla
router.get('/:sigla', listarFila);

// Rota POST /api/fila/:sigla/aprovar-lote
router.post('/:sigla/aprovar-lote', aprovarLoteMes);

export default router;
