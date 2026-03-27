import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middlewares/errorHandler';

const prisma = new PrismaClient();

// Converter valores numéricos para garantir que são números válidos
function serializeCliente(cliente: any) {
  return {
    ...cliente,
    saldo: Number(cliente.saldo),
    rendaMensal: Number(cliente.rendaMensal),
    score: Number(cliente.score),
  };
}

function serializeEmprestimo(emprestimo: any) {
  return {
    ...emprestimo,
    valorSolicitado: Number(emprestimo.valorSolicitado),
    valorAprovado: emprestimo.valorAprovado ? Number(emprestimo.valorAprovado) : null,
    taxaJuros: Number(emprestimo.taxaJuros),
    saldoDevedor: Number(emprestimo.saldoDevedor),
    parcelas: emprestimo.parcelas?.map((p: any) => ({
      ...p,
      valor: Number(p.valor),
    })) || [],
  };
}

// Obter perfil do cliente
export async function obterPerfil(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const clienteId = Number(req.params.id);
    if (isNaN(clienteId)) {
      throw new AppError(400, 'ID do cliente inválido');
    }

    const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
    if (!cliente) {
      throw new AppError(404, 'Cliente não encontrado');
    }

    // Não retornar senha
    const { senha, ...clienteSemSenha } = cliente;
    res.json(serializeCliente(clienteSemSenha));
  } catch (err) {
    next(err);
  }
}

// Listar empréstimos do cliente
export async function listarEmprestimos(
  req: Request<{ clienteId: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const clienteId = Number(req.params.clienteId);
    if (isNaN(clienteId)) {
      throw new AppError(400, 'ID do cliente inválido');
    }

    const emprestimos = await prisma.emprestimo.findMany({
      where: { clienteId },
      include: { parcelas: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(emprestimos.map(serializeEmprestimo));
  } catch (err) {
    next(err);
  }
}

// Obter empréstimo específico
export async function obterEmprestimo(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) {
  try {
    const emprestimoId = Number(req.params.id);
    if (isNaN(emprestimoId)) {
      throw new AppError(400, 'ID do empréstimo inválido');
    }

    const emprestimo = await prisma.emprestimo.findUnique({
      where: { id: emprestimoId },
      include: { parcelas: true },
    });

    if (!emprestimo) {
      throw new AppError(404, 'Empréstimo não encontrado');
    }

    res.json(serializeEmprestimo(emprestimo));
  } catch (err) {
    next(err);
  }
}
