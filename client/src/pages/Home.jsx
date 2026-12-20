import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <header className="topbar">
        <strong>Gram Sahay</strong>
        <div>
          {user.name} ({user.role}) <button onClick={logout}>Logout</button>
        </div>
      </header>
      <p>Welcome, {user.name}. Your dashboard will appear here.</p>
    </div>
  );
}