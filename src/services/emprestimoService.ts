import { PrismaClient } from '@prisma/client';
import { consultarCredito, verificarElegibilidade } from './creditoService';
import { gerarParcelas, recalcularParcelas } from './parcelaService';
import { AppError } from '../middlewares/errorHandler';

const prisma = new PrismaClient();

// Taxa de juros anual padrão (2.5% ao mês = 30% ao ano)
const TAXA_JUROS_ANUAL = 0.30;

/**
 * RF01, RF02, RF03 — Solicitar empréstimo
 * Fluxo: validar renda → verificar crédito → aprovar → liberar valor → gerar parcelas
 */
export async function solicitarEmprestimo(
  clienteId: number,
  valorSolicitado: number,
  prazoMeses: number
) {
  // Buscar dados do cliente
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });

  if (!cliente) {
    throw new AppError(404, 'Cliente não encontrado');
  }


  // RF02 — Verificação de score e inadimplência via bureau de crédito (mock)
  const consultaCredito = consultarCredito(cliente.score, cliente.inadimplente);
  const { elegivel, motivo } = verificarElegibilidade(consultaCredito);

  if (!elegivel) {
    // Registrar o empréstimo recusado com o motivo no banco de dados
    const emprestimoRecusado = await prisma.emprestimo.create({
      data: {
        clienteId,
        valorSolicitado,
        taxaJuros: TAXA_JUROS_ANUAL,
        prazoMeses,
        status: 'RECUSADO',
        motivoRecusa: motivo!,
      },
    });

    throw new AppError(403, motivo!);
  }

  // RF03 — Aprovação: criar registro do empréstimo com status APROVADO
  const emprestimo = await prisma.emprestimo.create({
    data: {
      clienteId,
      valorSolicitado,
      valorAprovado: valorSolicitado,
      taxaJuros: TAXA_JUROS_ANUAL,
      prazoMeses,
      saldoDevedor: valorSolicitado,
      status: 'APROVADO',
    },
  });

  // RF03 — Liberar o valor na conta do cliente (atualizar saldo)
  await prisma.cliente.update({
    where: { id: clienteId },
    data: { saldo: { increment: valorSolicitado } },
  });

  // RF03 — Gerar parcelas automaticamente com base no prazo informado
  const parcelas = await gerarParcelas(
    emprestimo.id,
    valorSolicitado,
    TAXA_JUROS_ANUAL,
    prazoMeses,
    cliente.rendaMensal // crédito total do cliente baseado na renda
  );

  return {
    emprestimo,
    parcelas,
    mensagem: `Empréstimo aprovado! R$ ${valorSolicitado.toFixed(2)} liberado na sua conta.`,
  };
}

/**
 * RF04 — Débito automático: pagar a próxima parcela pendente
 * Debitar o valor da parcela do saldo do cliente e marcar como PAGA
 */
export async function pagarParcela(emprestimoId: number) {
  const emprestimo = await prisma.emprestimo.findUnique({
    where: { id: emprestimoId },
    include: { cliente: true },
  });

  if (!emprestimo) {
    throw new AppError(404, 'Empréstimo não encontrado');
  }

  // Buscar a próxima parcela pendente (menor número de parcela)
  const proximaParcela = await prisma.parcela.findFirst({
    where: { emprestimoId, status: 'PENDENTE' },
    orderBy: { numeroParcela: 'asc' },
  });

  if (!proximaParcela) {
    throw new AppError(400, 'Não há parcelas pendentes para este empréstimo');
  }

  // Verificar se o cliente tem saldo suficiente
  if (emprestimo.cliente.saldo < proximaParcela.valor) {
    throw new AppError(
      400,
      `Saldo insuficiente. Saldo: R$ ${emprestimo.cliente.saldo.toFixed(2)}, Parcela: R$ ${proximaParcela.valor.toFixed(2)}`
    );
  }

  // Debitar o valor da parcela do saldo do cliente
  await prisma.cliente.update({
    where: { id: emprestimo.clienteId },
    data: { saldo: { decrement: proximaParcela.valor } },
  });

  // Atualizar status da parcela para PAGA
  const parcelaAtualizada = await prisma.parcela.update({
    where: { id: proximaParcela.id },
    data: {
      status: 'PAGA',
      dataPagamento: new Date(),
    },
  });

  // Atualizar saldo devedor do empréstimo
  await prisma.emprestimo.update({
    where: { id: emprestimoId },
    data: { saldoDevedor: { decrement: proximaParcela.valor } },
  });

  // Verificar se todas as parcelas foram pagas
  const parcelasPendentes = await prisma.parcela.count({
    where: { emprestimoId, status: 'PENDENTE' },
  });

  if (parcelasPendentes === 0) {
    await prisma.emprestimo.update({
      where: { id: emprestimoId },
      data: { status: 'QUITADO', saldoDevedor: 0 },
    });
  }

  return {
    parcela: parcelaAtualizada,
    parcelasRestantes: parcelasPendentes,
    mensagem: `Parcela ${proximaParcela.numeroParcela} paga com sucesso!`,
  };
}

/**
 * RF05 — Amortização de dívida
 * Regra de negócio: a amortização é aplicada sobre o saldo devedor (principal), NÃO sobre os juros
 * Recalcular as parcelas restantes após amortização
 */
export async function amortizar(emprestimoId: number, valorAmortizacao: number) {
  const emprestimo = await prisma.emprestimo.findUnique({
    where: { id: emprestimoId },
    include: { cliente: true },
  });

  if (!emprestimo) {
    throw new AppError(404, 'Empréstimo não encontrado');
  }

  if (emprestimo.status !== 'APROVADO') {
    throw new AppError(400, 'Só é possível amortizar empréstimos com status APROVADO');
  }

  // Verificar se o cliente tem saldo suficiente para a amortização
  if (emprestimo.cliente.saldo < valorAmortizacao) {
    throw new AppError(
      400,
      `Saldo insuficiente para amortização. Saldo: R$ ${emprestimo.cliente.saldo.toFixed(2)}`
    );
  }

  // Verificar se o valor de amortização não excede o saldo devedor
  if (valorAmortizacao > emprestimo.saldoDevedor) {
    throw new AppError(
      400,
      `Valor de amortização (R$ ${valorAmortizacao.toFixed(2)}) excede o saldo devedor (R$ ${emprestimo.saldoDevedor.toFixed(2)})`
    );
  }

  // Debitar o valor de amortização do saldo do cliente
  await prisma.cliente.update({
    where: { id: emprestimo.clienteId },
    data: { saldo: { decrement: valorAmortizacao } },
  });

  // Atualizar o saldo devedor — amortização aplicada sobre o principal
  const novoSaldoDevedor = emprestimo.saldoDevedor - valorAmortizacao;

  await prisma.emprestimo.update({
    where: { id: emprestimoId },
    data: { saldoDevedor: novoSaldoDevedor },
  });

  // Se o saldo devedor zerou, quitar o empréstimo
  if (novoSaldoDevedor <= 0) {
    await prisma.emprestimo.update({
      where: { id: emprestimoId },
      data: { status: 'QUITADO', saldoDevedor: 0 },
    });

    // Marcar todas as parcelas pendentes como pagas
    await prisma.parcela.updateMany({
      where: { emprestimoId, status: 'PENDENTE' },
      data: { status: 'PAGA', dataPagamento: new Date() },
    });

    return {
      novoSaldoDevedor: 0,
      mensagem: 'Empréstimo quitado integralmente com a amortização!',
    };
  }

  // Recalcular parcelas restantes com o novo saldo devedor
  const parcelasRecalculadas = await recalcularParcelas(
    emprestimoId,
    novoSaldoDevedor,
    emprestimo.taxaJuros
  );

  return {
    novoSaldoDevedor,
    parcelasRecalculadas,
    mensagem: `Amortização de R$ ${valorAmortizacao.toFixed(2)} aplicada. Parcelas recalculadas.`,
  };
}
