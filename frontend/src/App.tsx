import "./index.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { GlobalErrorHandler } from "./components/feedback/GlobalErrorHandler";
import ErrorBoundary from "./components/feedback/ErrorBoundary";
import { GlobalLoader } from "./components/feedback/GlobalLoader";
import ProtectedRoute from "./components/guards/ProtectedRoute";
import Layout from "./components/layout/Layout";
import LoginPage from "./features/auth/LoginPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import AllUser from "./features/users/AllUser";
import AllProject from "./features/projects/AllProject";

import ParentHandeler from "./features/handover/ParentHandeler";


function App() {
  return (
    <ErrorBoundary>
      {/* <GlobalLoader /> */}
      <GlobalErrorHandler />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/users" element={<AllUser />} />
          <Route path="/projects" element={<AllProject />} />
          <Route path="/handover" element={<ParentHandeler />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;