import { Request, Response, NextFunction } from 'express';
import { solicitarEmprestimoSchema, amortizarSchema } from '../validators/emprestimoValidator';
import * as emprestimoService from '../services/emprestimoService';
import { ZodError } from 'zod';
import { AppError } from '../middlewares/errorHandler';

// RF01/RF02/RF03 — Solicitar empréstimo
export async function solicitar(req: Request, res: Response, next: NextFunction) {
  try {
    const dados = solicitarEmprestimoSchema.parse(req.body);
    const resultado = await emprestimoService.solicitarEmprestimo(
      dados.clienteId,
      dados.valorSolicitado,
      dados.prazoMeses
    );
    res.status(201).json(resultado);
  } catch (err) {
    if (err instanceof ZodError) {
      return next(new AppError(400, err.issues.map((e: { message: string }) => e.message).join(', ')));
    }
    next(err);
  }
}

// RF04 — Pagar próxima parcela pendente
export async function pagarParcela(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const emprestimoId = Number(req.params.id);
    if (Number.isNaN(emprestimoId)) {
      throw new AppError(400, 'ID do empréstimo inválido');
    }
    const resultado = await emprestimoService.pagarParcela(emprestimoId);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

// RF05 — Amortização de dívida
export async function amortizar(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const emprestimoId = Number(req.params.id);
    if (Number.isNaN(emprestimoId)) {
      throw new AppError(400, 'ID do empréstimo inválido');
    }
    const { valorAmortizacao } = amortizarSchema.parse(req.body);
    const resultado = await emprestimoService.amortizar(emprestimoId, valorAmortizacao);
    res.json(resultado);
  } catch (err) {
    if (err instanceof ZodError) {
      return next(new AppError(400, err.issues.map((e: { message: string }) => e.message).join(', ')));
    }
    next(err);
  }
}
