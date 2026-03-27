export interface Cliente {
  id: number;
  nome: string;
  email: string;
  saldo: number;
  score: number;
  rendaMensal: number;
  inadimplente: boolean;
}

export interface Parcela {
  id: number;
  emprestimoId: number;
  numeroParcela: number;
  valor: number;
  dataVencimento: string;
  status: 'PENDENTE' | 'PAGA';
  dataPagamento: string | null;
}

export interface Emprestimo {
  id: number;
  clienteId: number;
  valorSolicitado: number;
  valorAprovado: number | null;
  taxaJuros: number;
  prazoMeses: number;
  saldoDevedor: number;
  status: 'PENDENTE' | 'APROVADO' | 'RECUSADO' | 'QUITADO';
  motivoRecusa: string | null;
  createdAt: string;
  parcelas?: Parcela[];
}

export interface LoginResponse {
  token: string;
  cliente: Cliente;
}

export interface SolicitarEmprestimoResponse {
  emprestimo: Emprestimo;
  parcelas: Parcela[];
  mensagem: string;
}

export interface PagarParcelaResponse {
  parcela: Parcela;
  parcelasRestantes: number;
  mensagem: string;
}

export interface AmortizarResponse {
  novoSaldoDevedor: number;
  parcelasRecalculadas?: Parcela[];
  mensagem: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}
