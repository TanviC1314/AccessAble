import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../../lib/AuthContext";
import "./AppLayout.css";

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-link nav-link--active" : "nav-link";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-header__title">AccessAble</span>
        <nav className="app-header__nav">
          <NavLink to="/" end className={navLinkClassName}>
            Map
          </NavLink>
          <NavLink to="/report" className={navLinkClassName}>
            Report a barrier
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClassName}>
            Organisation dashboard
          </NavLink>
          {user && (
            <NavLink to="/my-reports" className={navLinkClassName}>
              My reports
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink to="/account" className={navLinkClassName}>
                {user.email}
              </NavLink>
              <button type="button" className="nav-link" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className={navLinkClassName}>
              Sign in
            </NavLink>
          )}
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
