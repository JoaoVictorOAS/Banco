/**
 * Utilitários para cálculos de amortização
 */

/**
 * Calcula o valor da parcela usando o sistema PRICE (parcelas fixas)
 * Fórmula: PMT = PV * [i * (1+i)^n] / [(1+i)^n - 1]
 */
export function calcularParcelaPRICE(
  valorPresente: number,
  taxaAnual: number,
  prazoMeses: number
): number {
  const taxaMensal = taxaAnual / 12;

  if (taxaMensal === 0) {
    return valorPresente / prazoMeses;
  }

  const fator = Math.pow(1 + taxaMensal, prazoMeses);
  return valorPresente * (taxaMensal * fator) / (fator - 1);
}

/**
 * Calcula o saldo devedor após N parcelas pagas (sistema PRICE)
 */
export function calcularSaldoDevedor(
  valorOriginal: number,
  taxaAnual: number,
  prazoTotal: number,
  parcelasPagas: number
): number {
  const taxaMensal = taxaAnual / 12;

  if (taxaMensal === 0) {
    return valorOriginal * (1 - parcelasPagas / prazoTotal);
  }

  const fator = Math.pow(1 + taxaMensal, prazoTotal);
  const fatorPago = Math.pow(1 + taxaMensal, parcelasPagas);

  return valorOriginal * (fator - fatorPago) / (fator - 1);
}
