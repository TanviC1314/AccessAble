import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../lib/AuthContext";

export default function RequireStaff({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p style={{ padding: "2rem" }}>Loading…</p>;
  }

  if (!user || (user.role !== "org_staff" && user.role !== "admin")) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
