import { Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import MapPage from "./pages/MapPage";
import OrganisationDashboardPage from "./pages/OrganisationDashboardPage";
import SubmitReportPage from "./pages/SubmitReportPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<MapPage />} />
        <Route path="report" element={<SubmitReportPage />} />
        <Route path="dashboard" element={<OrganisationDashboardPage />} />
      </Route>
    </Routes>
  );
}
