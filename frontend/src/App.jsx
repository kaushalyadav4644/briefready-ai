import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import NewAnalysis from "./pages/NewAnalysis";
import AnalysisResults from "./pages/AnalysisResults";
import Settings from "./pages/Settings";
import DependencyGraphPage from "./pages/DependencyGraphPage";

import SystemCopilot from "./components/system-copilot/SystemCopilot";

// Protected pages
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B16] text-white">
        Loading your workspace...
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

// Public pages
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B16] text-white">
        Loading...
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <>
      <Routes>
        {/* Authentication */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Projects */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          }
        />

        {/* New Analysis */}
        <Route
          path="/analysis/new"
          element={
            <ProtectedRoute>
              <NewAnalysis />
            </ProtectedRoute>
          }
        />

        {/* Analysis Results */}
        <Route
          path="/analysis/:id"
          element={
            <ProtectedRoute>
              <AnalysisResults />
            </ProtectedRoute>
          }
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Dependency Graph */}
        <Route
          path="/projects/:projectId/dependency-graph"
          element={
            <ProtectedRoute>
              <DependencyGraphPage />
            </ProtectedRoute>
          }
        />

        {/* Default routes */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>

      {/* Show AI Copilot only for authenticated users */}
      {!loading && user && <SystemCopilot />}
    </>
  );
}
