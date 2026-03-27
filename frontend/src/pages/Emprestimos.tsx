import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { emprestimoApi } from '../api/api';
import type { Emprestimo } from '../types';
import { AxiosError } from 'axios';
import Parcelas from '../components/Parcelas';
import Amortizacao from '../components/Amortizacao';

export default function Emprestimos() {
  const { cliente } = useAuth();
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [emprestimoSelecionado, setEmprestimoSelecionado] = useState<number | null>(null);
  const [mostrarParcelas, setMostrarParcelas] = useState(false);
  const [mostrarAmortizacao, setMostrarAmortizacao] = useState(false);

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

  const handleVerParcelas = (emprestimoId: number) => {
    setEmprestimoSelecionado(emprestimoId);
    setMostrarParcelas(true);
    setMostrarAmortizacao(false);
  };

  const handleAmortizar = (emprestimoId: number) => {
    setEmprestimoSelecionado(emprestimoId);
    setMostrarAmortizacao(true);
    setMostrarParcelas(false);
  };

  const handleFecharModal = () => {
    setMostrarParcelas(false);
    setMostrarAmortizacao(false);
    setEmprestimoSelecionado(null);
  };

  const handlePagamentoRealizado = () => {
    carregarEmprestimos();
  };

  const handleAmortizacaoRealizada = () => {
    carregarEmprestimos();
    handleFecharModal();
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Carregando empréstimos...</p>
      </div>
    );
  }

  return (
    <div className="emprestimos-page">
      <div className="page-header">
        <h1>Meus Empréstimos</h1>
        <Link to="/solicitar" className="btn btn-primary">
          Solicitar Novo Empréstimo
        </Link>
      </div>

      {erro && <div className="erro-message">{erro}</div>}

      {emprestimos.length === 0 ? (
        <div className="empty-state">
          <h3>Nenhum empréstimo encontrado</h3>
          <p>Você ainda não possui empréstimos cadastrados.</p>
          <Link to="/solicitar" className="btn btn-primary">
            Solicitar Empréstimo
          </Link>
        </div>
      ) : (
        <div className="emprestimos-grid">
          {emprestimos.map((emprestimo) => (
            <div key={emprestimo.id} className="emprestimo-card-detailed">
              <div className="emprestimo-header">
                <h3>Empréstimo #{emprestimo.id}</h3>
                <span className={`status-badge status-${emprestimo.status.toLowerCase()}`}>
                  {emprestimo.status}
                </span>
              </div>

              <div className="emprestimo-details">
                <div className="detail-row">
                  <span className="detail-label">Valor Solicitado:</span>
                  <span className="detail-value">
                    R$ {emprestimo.valorSolicitado.toFixed(2)}
                  </span>
                </div>

                {emprestimo.valorAprovado && (
                  <div className="detail-row">
                    <span className="detail-label">Valor Aprovado:</span>
                    <span className="detail-value">
                      R$ {emprestimo.valorAprovado.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="detail-label">Taxa de Juros:</span>
                  <span className="detail-value">
                    {(emprestimo.taxaJuros * 100).toFixed(1)}% ao ano
                  </span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Prazo:</span>
                  <span className="detail-value">{emprestimo.prazoMeses} meses</span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Saldo Devedor:</span>
                  <span className="detail-value saldo-devedor">
                    R$ {emprestimo.saldoDevedor.toFixed(2)}
                  </span>
                </div>

                {emprestimo.motivoRecusa && (
                  <div className="detail-row motivo-recusa">
                    <span className="detail-label">Motivo da Recusa:</span>
                    <span className="detail-value">{emprestimo.motivoRecusa}</span>
                  </div>
                )}
              </div>

              {emprestimo.status === 'APROVADO' && (
                <div className="emprestimo-actions">
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleVerParcelas(emprestimo.id)}
                  >
                    Ver Parcelas
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleAmortizar(emprestimo.id)}
                  >
                    Amortizar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal de Parcelas */}
      {mostrarParcelas && emprestimoSelecionado && (
        <div className="modal-overlay" onClick={handleFecharModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleFecharModal}>
              ×
            </button>
            <Parcelas
              emprestimoId={emprestimoSelecionado}
              onPagamentoRealizado={handlePagamentoRealizado}
            />
          </div>
        </div>
      )}

      {/* Modal de Amortização */}
      {mostrarAmortizacao && emprestimoSelecionado && (
        <div className="modal-overlay" onClick={handleFecharModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleFecharModal}>
              ×
            </button>
            <Amortizacao
              emprestimoId={emprestimoSelecionado}
              onAmortizacaoRealizada={handleAmortizacaoRealizada}
              onCancel={handleFecharModal}
            />
          </div>
        </div>
      )}
    </div>
  );
}
