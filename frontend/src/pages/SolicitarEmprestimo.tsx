import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { emprestimoApi } from '../api/api';
import { AxiosError } from 'axios';

export default function SolicitarEmprestimo() {
  const { cliente, updateCliente } = useAuth();
  const navigate = useNavigate();
  const [valorSolicitado, setValorSolicitado] = useState('');
  const [prazoMeses, setPrazoMeses] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  const limiteRenda = cliente ? cliente.rendaMensal * 0.3 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setCarregando(true);

    if (!cliente) {
      setErro('Cliente não encontrado');
      setCarregando(false);
      return;
    }

    try {
      const valor = parseFloat(valorSolicitado);
      const prazo = parseInt(prazoMeses, 10);

      if (isNaN(valor) || valor <= 0) {
        setErro('Valor solicitado deve ser um número positivo');
        setCarregando(false);
        return;
      }

      if (isNaN(prazo) || prazo < 1 || prazo > 60) {
        setErro('Prazo deve ser entre 1 e 60 meses');
        setCarregando(false);
        return;
      }

      const response = await emprestimoApi.solicitar(cliente.id, valor, prazo);

      setSucesso(response.mensagem);

      // Atualizar saldo do cliente
      updateCliente({
        ...cliente,
        saldo: cliente.saldo + valor,
      });

      // Limpar formulário
      setValorSolicitado('');
      setPrazoMeses('');

      // Redirecionar após 2 segundos
      setTimeout(() => {
        navigate('/emprestimos');
      }, 2000);
    } catch (err) {
      if (err instanceof AxiosError) {
        setErro(err.response?.data?.message || 'Erro ao solicitar empréstimo');
      } else {
        setErro('Erro ao solicitar empréstimo. Tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="solicitar-emprestimo">
      <div className="page-header">
        <h1>Solicitar Empréstimo</h1>
        <p>Preencha os dados abaixo para solicitar um empréstimo</p>
      </div>

      <div className="info-card">
        <h3>Informações do Cliente</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Nome:</span>
            <span className="info-value">{cliente?.nome}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Renda Mensal:</span>
            <span className="info-value">R$ {cliente?.rendaMensal?.toFixed(2)}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Score:</span>
            <span className="info-value">{cliente?.score}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Limite Disponível:</span>
            <span className="info-value">R$ {limiteRenda.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          {erro && <div className="erro-message">{erro}</div>}
          {sucesso && <div className="sucesso-message">{sucesso}</div>}

          <div className="form-group">
            <label htmlFor="valor">Valor Solicitado (R$)</label>
            <input
              type="number"
              id="valor"
              value={valorSolicitado}
              onChange={(e) => setValorSolicitado(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0.01"
              max={limiteRenda}
              required
              disabled={carregando}
            />
            <small className="form-help">
              Valor máximo: R$ {limiteRenda.toFixed(2)} (30% da renda mensal)
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="prazo">Prazo (meses)</label>
            <input
              type="number"
              id="prazo"
              value={prazoMeses}
              onChange={(e) => setPrazoMeses(e.target.value)}
              placeholder="12"
              min="1"
              max="60"
              required
              disabled={carregando}
            />
            <small className="form-help">Prazo entre 1 e 60 meses</small>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
              disabled={carregando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={carregando}>
              {carregando ? 'Solicitando...' : 'Solicitar Empréstimo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
