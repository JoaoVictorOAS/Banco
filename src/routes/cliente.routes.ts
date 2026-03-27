import { Router } from 'express';
import { obterPerfil, listarEmprestimos, obterEmprestimo } from '../controllers/clienteController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// Todas as rotas de cliente requerem autenticação
router.use(authMiddleware);

// Obter perfil do cliente
router.get('/:id', obterPerfil);

// Listar empréstimos do cliente
router.get('/:clienteId/emprestimos', listarEmprestimos);

export { router as clienteRoutes };
