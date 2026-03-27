// Serviço mock do bureau de crédito — simula consulta de score e inadimplência (RF02)

export interface ConsultaCredito {
  score: number;
  inadimplente: boolean;
}

/**
 * Simula a consulta ao bureau de crédito.
 * Em produção, seria uma chamada a um serviço externo (Serasa, SPC, etc.)
 * Aqui retorna os dados já cadastrados do cliente.
 */
export function consultarCredito(score: number, inadimplente: boolean): ConsultaCredito {
  return { score, inadimplente };
}

/**
 * RF02 — Verifica se o cliente está apto ao crédito.
 * Regra de negócio: score >= 500 (escala 0-1000) E não pode estar inadimplente.
 */
export function verificarElegibilidade(consulta: ConsultaCredito): {
  elegivel: boolean;
  motivo?: string;
} {
  if (consulta.inadimplente) {
    return {
      elegivel: false,
      motivo: 'Cliente está inadimplente. Não é possível aprovar o empréstimo.',
    };
  }

  if (consulta.score < 500) {
    return {
      elegivel: false,
      motivo: `Score de crédito insuficiente (${consulta.score}/1000). Mínimo necessário: 500.`,
    };
  }

  return { elegivel: true };
}
