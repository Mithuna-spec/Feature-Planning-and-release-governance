import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "../pages/Dashboard";
import FeatureFlags from "../pages/FeatureFlags";
import Environments from "../pages/Environments";
import Targeting from "../pages/Targeting";
import AuditLogs from "../pages/AuditLogs";
import Analytics from "../pages/Analytics";
import FlagDetail from "../pages/FlagDetail";

export default function AppRoutes() {
  return (
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/flags" element={<FeatureFlags />} />
        <Route path="/environments" element={<Environments />} />
        <Route path="/targeting" element={<Targeting />} />
        <Route path="/audit-logs" element={<AuditLogs />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/flags/:key" element={<FlagDetail />} />
      </Routes>
  );
}