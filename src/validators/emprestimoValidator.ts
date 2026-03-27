import { z } from 'zod';

// Validação de entrada para solicitar empréstimo (RF01)
export const solicitarEmprestimoSchema = z.object({
  clienteId: z.number().int().positive('ID do cliente deve ser um número positivo'),
  valorSolicitado: z.number().positive('Valor solicitado deve ser positivo'),
  prazoMeses: z.number().int().min(1, 'Prazo mínimo é 1 mês').max(60, 'Prazo máximo é 60 meses'),
});

// Validação de entrada para amortização (RF05)
export const amortizarSchema = z.object({
  valorAmortizacao: z.number().positive('Valor de amortização deve ser positivo'),
});

// Validação de login
export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export type SolicitarEmprestimoInput = z.infer<typeof solicitarEmprestimoSchema>;
export type AmortizarInput = z.infer<typeof amortizarSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
