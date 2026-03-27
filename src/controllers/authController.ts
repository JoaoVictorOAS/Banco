import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { loginSchema } from '../validators/emprestimoValidator';
import { AppError } from '../middlewares/errorHandler';
import { ZodError } from 'zod';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'agiotech-secret-key';

// Autenticação — gera token JWT com expiração de 1 hora (RNF de Segurança)
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, senha } = loginSchema.parse(req.body);

    const cliente = await prisma.cliente.findUnique({ where: { email } });
    if (!cliente) {
      throw new AppError(401, 'Credenciais inválidas');
    }

    const senhaValida = await bcrypt.compare(senha, cliente.senha);
    if (!senhaValida) {
      throw new AppError(401, 'Credenciais inválidas');
    }

    // Token JWT com expiração de 1 hora
    const token = jwt.sign({ id: cliente.id }, JWT_SECRET, { expiresIn: '1h' });

    res.json({
      token,
      cliente: {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        saldo: Number(cliente.saldo),
        rendaMensal: Number(cliente.rendaMensal),
        score: Number(cliente.score),
        inadimplente: cliente.inadimplente,
      },
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return next(new AppError(400, err.issues.map((e: { message: string }) => e.message).join(', ')));
    }
    next(err);
  }
}
