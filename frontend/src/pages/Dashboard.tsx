import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { emprestimoApi } from '../api/api';
import type { Emprestimo } from '../types';
import { AxiosError } from 'axios';

export default function Dashboard() {
  const { cliente } = useAuth();
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarEmprestimos();
  }, []);

  const carregarEmprestimos = async () => {
    if (!cliente) return;

    try {
      const data = await emprestimoApi.listarEmprestimos(cliente.id);
      setEmprestimos(data);
    } catch (err) {
      if (err instanceof AxiosError) {
        setErro(err.response?.data?.message || 'Erro ao carregar empréstimos');
      }
    } finally {
      setCarregando(false);
    }
  };

  const emprestimosAtivos = emprestimos.filter((e) => e.status === 'APROVADO');
  const emprestimosQuitados = emprestimos.filter((e) => e.status === 'QUITADO');
  const totalDivida = emprestimosAtivos.reduce((acc, e) => acc + e.saldoDevedor, 0);

  if (carregando) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Carregando dados...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Bem-vindo, {cliente?.nome}!</p>
      </div>

      {erro && <div className="erro-message">{erro}</div>}

      <div className="dashboard-cards">
        <div className="card card-saldo">
          <h3>Saldo Disponível</h3>
          <p className="card-value">R$ {cliente?.saldo?.toFixed(2) || '0.00'}</p>
        </div>

        <div className="card card-emprestimos">
          <h3>Empréstimos Ativos</h3>
          <p className="card-value">{emprestimosAtivos.length}</p>
        </div>

        <div className="card card-divida">
          <h3>Dívida Total</h3>
          <p className="card-value">R$ {totalDivida.toFixed(2)}</p>
        </div>

        <div className="card card-quitados">
          <h3>Empréstimos Quitados</h3>
          <p className="card-value">{emprestimosQuitados.length}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Empréstimos Recentes</h2>
          <Link to="/emprestimos" className="btn btn-secondary">
            Ver Todos
          </Link>
        </div>

        {emprestimos.length === 0 ? (
          <div className="empty-state">
            <p>Você ainda não possui empréstimos.</p>
            <Link to="/solicitar" className="btn btn-primary">
              Solicitar Empréstimo
            </Link>
          </div>
        ) : (
          <div className="emprestimos-lista">
            {emprestimos.slice(0, 3).map((emprestimo) => (
              <div key={emprestimo.id} className="emprestimo-card">
                <div className="emprestimo-info">
                  <h4>Empréstimo #{emprestimo.id}</h4>
                  <p className="emprestimo-valor">
                    Valor: R$ {emprestimo.valorSolicitado.toFixed(2)}
                  </p>
                  <p className="emprestimo-prazo">Prazo: {emprestimo.prazoMeses} meses</p>
                </div>
                <div className="emprestimo-status">
                  <span className={`status-badge status-${emprestimo.status.toLowerCase()}`}>
                    {emprestimo.status}
                  </span>
                  <p className="emprestimo-saldo">
                    Saldo: R$ {emprestimo.saldoDevedor.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-actions">
        <Link to="/solicitar" className="btn btn-primary btn-large">
          Solicitar Novo Empréstimo
        </Link>
      </div>
    </div>
  );
}
