import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
// Fetch permissions from backend (function already exists in api)
import { loginUserPermissions } from "../../api";
// Save fetched permissions into localStorage
import { setUserPermissions } from "../../utils/checkPermissionUser.Utils";

const Layout: React.FC = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Close sidebar when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Fetch fresh permissions on Layout mount (login + every F5 refresh).
  // NOTE: dependency is only [dispatch], so it runs once per mount —
  // page navigation inside the layout will NOT trigger another call.
  useEffect(() => {
    const refreshPermissions = async () => {
      // Safety: only fetch if user is logged in (token exists)
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const permRes = await loginUserPermissions(dispatch);

        // Response shape: { Success: true, Result: ["Auth.User.View", ...] }
        if (permRes.Success && Array.isArray(permRes.Result)) {
          setUserPermissions(permRes.Result);
        } else {
          setUserPermissions([]); // avoid stale permissions
        }
      } catch {
        // Silent fail — axiosServices already shows a global error via setError.
        // Don't break the UI just because permission fetch failed.
      }
    };

    refreshPermissions();
  }, [dispatch]);

  const handleMenuClick = () => {
    setSidebarOpen((prev) => !prev);
    setCollapsed((prev) => !prev);
  };

  return (
    <div className="flex min-h-screen bg-ink-950 text-ink-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={handleMenuClick} />

        <main className="flex-1 overflow-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;