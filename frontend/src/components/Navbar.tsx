import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { cliente, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">
          <h1>Empréstimos</h1>
        </Link>
      </div>

      <div className="navbar-menu">
        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
        <Link to="/emprestimos" className="nav-link">
          Empréstimos
        </Link>
        <Link to="/solicitar" className="nav-link">
          Solicitar Empréstimo
        </Link>
      </div>

      <div className="navbar-user">
        <span className="user-info">
          Olá, <strong>{cliente?.nome}</strong>
        </span>
        <span className="user-balance">
          Saldo: R$ {cliente?.saldo?.toFixed(2) || '0.00'}
        </span>
        <button onClick={handleLogout} className="btn btn-logout">
          Sair
        </button>
      </div>
    </nav>
  );
}
