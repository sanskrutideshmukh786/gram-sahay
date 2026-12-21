import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <header className="topbar">
        <strong className="brand">Gram Sahay</strong>
        <nav className="nav">
          {user.role === 'citizen' && (
            <>
              <NavLink to="/complaints/new">File complaint</NavLink>
              <NavLink to="/complaints/mine">My complaints</NavLink>
            </>
          )}
          {user.role === 'official' && <NavLink to="/dashboard">Dashboard</NavLink>}
          <NavLink to="/budget">Budget</NavLink>
        </nav>
        <div className="user">
          <span>
            {user.name} ({user.role})
          </span>
          <button className="small" onClick={logout}>
            Logout
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
}