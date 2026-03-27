import { createContext } from 'react';
import type { Cliente } from '../types';

export interface AuthContextType {
  cliente: Cliente | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  updateCliente: (cliente: Cliente) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
