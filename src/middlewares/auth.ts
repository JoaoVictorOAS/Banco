import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

const JWT_SECRET = process.env.JWT_SECRET || 'agiotech-secret-key';

export interface AuthRequest extends Request {
  clienteId?: number;
}

// Middleware de autenticação via JWT — RNF de Segurança
export function authMiddleware(req: AuthRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, 'Token de autenticação não fornecido');
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Formato de token inválido. Use: Bearer <token>');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number };
    req.clienteId = decoded.id;
    next();
  } catch {
    throw new AppError(401, 'Token inválido ou expirado');
  }
}
