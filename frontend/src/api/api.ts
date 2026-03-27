import axios, { AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import type {
  LoginResponse,
  SolicitarEmprestimoResponse,
  PagarParcelaResponse,
  AmortizarResponse,
  Emprestimo,
  Cliente,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT em todas as requisições
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('cliente');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: async (email: string, senha: string): Promise<LoginResponse> => {
    console.log('authApi.login chamado para:', email);
    console.log('API_BASE_URL:', API_BASE_URL);
    const response = await api.post<LoginResponse>('/api/auth/login', { email, senha });
    return response.data;
  },
};

// Empréstimos
export const emprestimoApi = {
  solicitar: async (
    clienteId: number,
    valorSolicitado: number,
    prazoMeses: number
  ): Promise<SolicitarEmprestimoResponse> => {
    const response = await api.post<SolicitarEmprestimoResponse>('/api/emprestimos/solicitar', {
      clienteId,
      valorSolicitado,
      prazoMeses,
    });
    return response.data;
  },

  pagarParcela: async (emprestimoId: number): Promise<PagarParcelaResponse> => {
    const response = await api.post<PagarParcelaResponse>(
      `/api/emprestimos/${emprestimoId}/pagar-parcela`
    );
    return response.data;
  },

  amortizar: async (
    emprestimoId: number,
    valorAmortizacao: number
  ): Promise<AmortizarResponse> => {
    const response = await api.post<AmortizarResponse>(
      `/api/emprestimos/${emprestimoId}/amortizar`,
      { valorAmortizacao }
    );
    return response.data;
  },

  listarEmprestimos: async (clienteId: number): Promise<Emprestimo[]> => {
    const response = await api.get<Emprestimo[]>(`/api/clientes/${clienteId}/emprestimos`);
    return response.data;
  },

  obterEmprestimo: async (emprestimoId: number): Promise<Emprestimo> => {
    const response = await api.get<Emprestimo>(`/api/emprestimos/${emprestimoId}`);
    return response.data;
  },
};

// Cliente
export const clienteApi = {
  obterPerfil: async (clienteId: number): Promise<Cliente> => {
    const response = await api.get<Cliente>(`/api/clientes/${clienteId}`);
    return response.data;
  },
};

export default api;
