import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Public paths that do not require the sidebar or navbar
  const publicPaths = ["/", "/login", "/register"];
  const isPublicPath = publicPaths.includes(location.pathname);

  if (isPublicPath) {
    return <AppRoutes />;
  }

  return (
    <div className="flex h-screen bg-slate-50/50 text-slate-800 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Page Content View */}
        <main className="flex-grow overflow-y-auto p-4 md:p-6 lg:p-8 focus:outline-none">
          <div className="max-w-7xl mx-auto">
            <AppRoutes />
          </div>
        </main>
      </div>
    </div>
  );
}