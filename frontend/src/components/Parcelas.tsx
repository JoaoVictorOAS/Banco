import { useState, useEffect } from 'react';
import { emprestimoApi } from '../api/api';
import type { Emprestimo } from '../types';
import { AxiosError } from 'axios';

interface ParcelasProps {
  emprestimoId: number;
  onPagamentoRealizado: () => void;
}

export default function Parcelas({ emprestimoId, onPagamentoRealizado }: ParcelasProps) {
  const [emprestimo, setEmprestimo] = useState<Emprestimo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [pagando, setPagando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    carregarEmprestimo();
  }, [emprestimoId]);

  const carregarEmprestimo = async () => {
    try {
      const data = await emprestimoApi.obterEmprestimo(emprestimoId);
      setEmprestimo(data);
    } catch (err) {
      if (err instanceof AxiosError) {
        setErro(err.response?.data?.message || 'Erro ao carregar empréstimo');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handlePagarParcela = async () => {
    setPagando(true);
    setErro('');
    setSucesso('');

    try {
      const response = await emprestimoApi.pagarParcela(emprestimoId);
      setSucesso(response.mensagem);
      await carregarEmprestimo();
      onPagamentoRealizado();
    } catch (err) {
      if (err instanceof AxiosError) {
        setErro(err.response?.data?.message || 'Erro ao pagar parcela');
      }
    } finally {
      setPagando(false);
    }
  };

  if (carregando) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Carregando parcelas...</p>
      </div>
    );
  }

  if (!emprestimo) {
    return <div className="erro-message">Empréstimo não encontrado</div>;
  }

  const parcelasPendentes = emprestimo.parcelas?.filter((p) => p.status === 'PENDENTE') || [];
  const parcelasPagas = emprestimo.parcelas?.filter((p) => p.status === 'PAGA') || [];

  return (
    <div className="parcelas-container">
      <h2>Parcelas do Empréstimo #{emprestimo.id}</h2>

      {erro && <div className="erro-message">{erro}</div>}
      {sucesso && <div className="sucesso-message">{sucesso}</div>}

      <div className="parcelas-summary">
        <div className="summary-item">
          <span className="summary-label">Total de Parcelas:</span>
          <span className="summary-value">{emprestimo.parcelas?.length || 0}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Parcelas Pagas:</span>
          <span className="summary-value">{parcelasPagas.length}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Parcelas Pendentes:</span>
          <span className="summary-value">{parcelasPendentes.length}</span>
        </div>
      </div>

      {parcelasPendentes.length > 0 && (
        <div className="proxima-parcela">
          <h3>Próxima Parcela</h3>
          <div className="parcela-card proxima">
            <div className="parcela-info">
              <span className="parcela-numero">Parcela {parcelasPendentes[0].numeroParcela}</span>
              <span className="parcela-valor">R$ {parcelasPendentes[0].valor.toFixed(2)}</span>
              <span className="parcela-vencimento">
                Vencimento: {new Date(parcelasPendentes[0].dataVencimento).toLocaleDateString('pt-BR')}
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={handlePagarParcela}
              disabled={pagando}
            >
              {pagando ? 'Pagando...' : 'Pagar Parcela'}
            </button>
          </div>
        </div>
      )}

      <div className="parcelas-lista">
        <h3>Todas as Parcelas</h3>
        <div className="parcelas-grid">
          {emprestimo.parcelas?.map((parcela) => (
            <div
              key={parcela.id}
              className={`parcela-card ${parcela.status.toLowerCase()}`}
            >
              <div className="parcela-header">
                <span className="parcela-numero">Parcela {parcela.numeroParcela}</span>
                <span className={`status-badge status-${parcela.status.toLowerCase()}`}>
                  {parcela.status}
                </span>
              </div>
              <div className="parcela-details">
                <div className="parcela-detail">
                  <span className="detail-label">Valor:</span>
                  <span className="detail-value">R$ {parcela.valor.toFixed(2)}</span>
                </div>
                <div className="parcela-detail">
                  <span className="detail-label">Vencimento:</span>
                  <span className="detail-value">
                    {new Date(parcela.dataVencimento).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                {parcela.dataPagamento && (
                  <div className="parcela-detail">
                    <span className="detail-label">Pagamento:</span>
                    <span className="detail-value">
                      {new Date(parcela.dataPagamento).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
