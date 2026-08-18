import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="layout">
      <header className="topbar">
        <span className="topbar-mark">Ledger</span>
        <div className="topbar-right">
          <span>{user?.name || user?.email}</span>
          <button onClick={handleLogout}>Sign out</button>
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
