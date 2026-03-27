import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * RF03 — Gera as parcelas do empréstimo aprovado.
 * Regra de negócio: cada parcela deve ser ≤ 30% do crédito total do cliente.
 * A taxa de juros é aplicada usando o sistema de amortização PRICE (parcelas fixas).
 */
export async function gerarParcelas(
  emprestimoId: number,
  valorTotal: number,
  taxaJuros: number,
  prazoMeses: number,
  creditoTotalCliente: number
) {
  // Cálculo da parcela usando tabela PRICE
  const taxaMensal = taxaJuros / 12;
  let valorParcela: number;

  if (taxaMensal === 0) {
    valorParcela = valorTotal / prazoMeses;
  } else {
    valorParcela =
      valorTotal * (taxaMensal * Math.pow(1 + taxaMensal, prazoMeses)) /
      (Math.pow(1 + taxaMensal, prazoMeses) - 1);
  }

  // Regra de negócio: cada parcela deve ser ≤ 30% do crédito total do cliente
  const limiteParcela = creditoTotalCliente * 0.3;
  if (valorParcela > limiteParcela) {
    throw new Error(
      `Valor da parcela (R$ ${valorParcela.toFixed(2)}) excede 30% do crédito total do cliente (R$ ${limiteParcela.toFixed(2)})`
    );
  }

  const parcelas = [];
  const hoje = new Date();

  for (let i = 1; i <= prazoMeses; i++) {
    const dataVencimento = new Date(hoje);
    dataVencimento.setMonth(dataVencimento.getMonth() + i);

    parcelas.push({
      emprestimoId,
      numeroParcela: i,
      valor: Math.round(valorParcela * 100) / 100,
      dataVencimento,
      status: 'PENDENTE',
    });
  }

  await prisma.parcela.createMany({ data: parcelas });

  return parcelas;
}

/**
 * RF05 — Recalcula parcelas após amortização.
 * A amortização é aplicada sobre o saldo devedor (principal), NÃO sobre os juros.
 */
export async function recalcularParcelas(
  emprestimoId: number,
  novoSaldoDevedor: number,
  taxaJuros: number
) {
  // Buscar parcelas pendentes
  const parcelasPendentes = await prisma.parcela.findMany({
    where: { emprestimoId, status: 'PENDENTE' },
    orderBy: { numeroParcela: 'asc' },
  });

  if (parcelasPendentes.length === 0) return [];

  const prazoRestante = parcelasPendentes.length;
  const taxaMensal = taxaJuros / 12;

  let novoValorParcela: number;
  if (taxaMensal === 0) {
    novoValorParcela = novoSaldoDevedor / prazoRestante;
  } else {
    novoValorParcela =
      novoSaldoDevedor * (taxaMensal * Math.pow(1 + taxaMensal, prazoRestante)) /
      (Math.pow(1 + taxaMensal, prazoRestante) - 1);
  }

  novoValorParcela = Math.round(novoValorParcela * 100) / 100;

  // Atualizar todas as parcelas pendentes com o novo valor
  for (const parcela of parcelasPendentes) {
    await prisma.parcela.update({
      where: { id: parcela.id },
      data: { valor: novoValorParcela },
    });
  }

  return parcelasPendentes.map((p) => ({ ...p, valor: novoValorParcela }));
}
