import { useState } from 'react';
import { emprestimoApi } from '../api/api';
import { AxiosError } from 'axios';

interface AmortizacaoProps {
  emprestimoId: number;
  onAmortizacaoRealizada: () => void;
  onCancel: () => void;
}

export default function Amortizacao({
  emprestimoId,
  onAmortizacaoRealizada,
  onCancel,
}: AmortizacaoProps) {
  const [valorAmortizacao, setValorAmortizacao] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setCarregando(true);

    try {
      const valor = parseFloat(valorAmortizacao);

      if (isNaN(valor) || valor <= 0) {
        setErro('Valor de amortização deve ser um número positivo');
        setCarregando(false);
        return;
      }

      const response = await emprestimoApi.amortizar(emprestimoId, valor);
      setSucesso(response.mensagem);
      setValorAmortizacao('');

      // Aguardar um pouco para mostrar a mensagem de sucesso
      setTimeout(() => {
        onAmortizacaoRealizada();
      }, 1500);
    } catch (err) {
      if (err instanceof AxiosError) {
        setErro(err.response?.data?.message || 'Erro ao realizar amortização');
      } else {
        setErro('Erro ao realizar amortização. Tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="amortizacao-container">
      <h2>Amortização de Dívida</h2>
      <p className="amortizacao-descricao">
        A amortização será aplicada sobre o saldo devedor (principal), não sobre os juros.
        As parcelas restantes serão recalculadas automaticamente.
      </p>

      {erro && <div className="erro-message">{erro}</div>}
      {sucesso && <div className="sucesso-message">{sucesso}</div>}

      <form onSubmit={handleSubmit} className="amortizacao-form">
        <div className="form-group">
          <label htmlFor="valorAmortizacao">Valor da Amortização (R$)</label>
          <input
            type="number"
            id="valorAmortizacao"
            value={valorAmortizacao}
            onChange={(e) => setValorAmortizacao(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0.01"
            required
            disabled={carregando}
          />
          <small className="form-help">
            Informe o valor que deseja amortizar do saldo devedor
          </small>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={carregando}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={carregando}>
            {carregando ? 'Processando...' : 'Confirmar Amortização'}
          </button>
        </div>
      </form>
    </div>
  );
}
