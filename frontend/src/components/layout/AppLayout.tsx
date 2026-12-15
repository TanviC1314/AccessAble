import { NavLink, Outlet } from "react-router-dom";

import "./AppLayout.css";

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-link nav-link--active" : "nav-link";

export default function AppLayout() {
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
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
