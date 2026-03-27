import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Cliente } from '../types';
import { authApi } from '../api/api';
import { AuthContext } from './AuthContextDefinition';

// Garantir que os números sejam parseados corretamente
function normalizeCliente(cliente: any): Cliente {
  return {
    ...cliente,
    saldo: Number(cliente.saldo),
    rendaMensal: Number(cliente.rendaMensal),
    score: Number(cliente.score),
  };
}

function getInitialAuthState() {
  const storedToken = localStorage.getItem('token');
  const storedCliente = localStorage.getItem('cliente');

  if (storedToken && storedCliente) {
    const parsed = JSON.parse(storedCliente);
    return {
      token: storedToken,
      cliente: normalizeCliente(parsed),
    };
  }

  return {
    token: null,
    cliente: null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [cliente, setCliente] = useState<Cliente | null>(() => getInitialAuthState().cliente);
  const [token, setToken] = useState<string | null>(() => getInitialAuthState().token);

  const login = async (email: string, senha: string) => {
    console.log('AuthContext.login chamado com:', { email });
    const response = await authApi.login(email, senha);
    console.log('Resposta da API:', response);
    const { token: newToken, cliente: newCliente } = response;

    const normalizedCliente = normalizeCliente(newCliente);

    localStorage.setItem('token', newToken);
    localStorage.setItem('cliente', JSON.stringify(normalizedCliente));

    setToken(newToken);
    setCliente(normalizedCliente);
    console.log('Login concluído, redirecionando...');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('cliente');
    setToken(null);
    setCliente(null);
  };

  const updateCliente = (updatedCliente: Cliente) => {
    const normalizedCliente = normalizeCliente(updatedCliente);
    localStorage.setItem('cliente', JSON.stringify(normalizedCliente));
    setCliente(normalizedCliente);
  };

  const value = useMemo(
    () => ({
      cliente,
      token,
      isAuthenticated: !!token,
      login,
      logout,
      updateCliente,
    }),
    [cliente, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


