import express from 'express';
import cors from 'cors';
import { emprestimoRoutes } from './routes/emprestimo.routes';
import { authRoutes } from './routes/auth.routes';
import { clienteRoutes } from './routes/cliente.routes';
import { errorHandler } from './middlewares/errorHandler';
import { timeoutMiddleware } from './middlewares/timeout';

const app = express();
const PORT = process.env.PORT || 3000;

// CORS — permitir requisições do frontend (rodando em porta diferente)
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// Middleware de timeout de 5 segundos em todas as rotas (RNF - Desempenho)
app.use(timeoutMiddleware(5000));

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/emprestimos', emprestimoRoutes);
app.use('/api/clientes', clienteRoutes);

// Middleware global de tratamento de erros
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

export default app;
