import { Router } from 'express';
import { solicitar, pagarParcela, amortizar } from '../controllers/emprestimoController';
import { obterEmprestimo } from '../controllers/clienteController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// Todas as rotas de empréstimo requerem autenticação JWT
router.use(authMiddleware);

// RF01/RF02/RF03 — Solicitar empréstimo
router.post('/solicitar', solicitar);

// RF04 — Débito automático (pagamento de parcela)
router.post('/:id/pagar-parcela', pagarParcela);

// RF05 — Amortização de dívida
router.post('/:id/amortizar', amortizar);

// Obter empréstimo específico
router.get('/:id', obterEmprestimo);

export { router as emprestimoRoutes };
