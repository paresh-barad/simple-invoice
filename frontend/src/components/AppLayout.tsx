import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <Link to="/invoices" className="brand">
            SimpleInvoice
          </Link>
          {user && <p className="user-meta">Signed in as {user.fullname}</p>}
        </div>
        <div className="header-actions">
          <Link to="/invoices/new" className="button button-primary">
            Create Invoice
          </Link>
          <button type="button" className="button button-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
