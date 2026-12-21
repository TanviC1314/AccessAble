import { Route, Routes } from "react-router-dom";

import RequireAuth from "./components/auth/RequireAuth";
import RequireStaff from "./components/auth/RequireStaff";
import AppLayout from "./components/layout/AppLayout";
import { AuthProvider } from "./lib/AuthContext";
import AccountSettingsPage from "./pages/AccountSettingsPage";
import LoginPage from "./pages/LoginPage";
import MapPage from "./pages/MapPage";
import MyReportsPage from "./pages/MyReportsPage";
import OrganisationDashboardPage from "./pages/OrganisationDashboardPage";
import SubmitReportPage from "./pages/SubmitReportPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<MapPage />} />
          <Route path="report" element={<SubmitReportPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route
            path="my-reports"
            element={
              <RequireAuth>
                <MyReportsPage />
              </RequireAuth>
            }
          />
          <Route
            path="account"
            element={
              <RequireAuth>
                <AccountSettingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="dashboard"
            element={
              <RequireStaff>
                <OrganisationDashboardPage />
              </RequireStaff>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
