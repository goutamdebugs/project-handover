import React from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import {
  HomeIcon,
  UserIcon,
  CloseIcon,
  FolderIcon,
  HandoverClipboardIcon,
} from "../ui/Icons";
// Permission helper — reads from localStorage
import { hasPermission } from "../../utils/checkPermissionUser.Utils";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
}

// Each menu item is tied to a Sidebar.* permission.
// If the user does not have that permission, the item is hidden.
const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    Icon: HomeIcon,
    permission: "Sidebar.Dashboard.View",
  },
  {
    to: "/users",
    label: "Users",
    Icon: UserIcon,
    permission: "Sidebar.User.View",
  },
  {
    to: "/projects",
    label: "Projects",
    Icon: FolderIcon,
    permission: "Sidebar.Project.View",
  },
  {
    to: "/handover",
    label: "Handover",
    Icon: HandoverClipboardIcon,
    permission: "Sidebar.Handover.View",
  },
];

const Sidebar: React.FC<SidebarProps> = ({ open, onClose, collapsed }) => {
  const user = useSelector((state: RootState) => state.auth.user);

  
  const visibleNavItems = navItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  return (
    <>
      {/* Mobile overlay — clicking it closes the sidebar */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/[0.06] bg-ink-900 transition-all duration-300 lg:static lg:z-auto lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        {/* Header — logo + brand name + close button */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-white/[0.06] ${
            collapsed ? "lg:justify-center lg:px-2" : "justify-between px-5"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-bloom-400 to-ember-500 text-sm font-black tracking-tight shadow-lg shadow-bloom-500/30">
              H
            </div>
            <span
              className={`text-base font-bold tracking-tight text-ink-100 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              HandOver
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-white/[0.06] hover:text-ink-100 lg:hidden"
            aria-label="Close menu"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Nav — only visible items are rendered */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <p
            className={`px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-wider text-ink-500 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            Workspace
          </p>

          {visibleNavItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-bloom-500/20 to-ember-500/10 text-ink-100 shadow-inner ring-1 ring-inset ring-white/[0.06]"
                    : "text-ink-400 hover:bg-white/[0.04] hover:text-ink-100"
                } ${collapsed ? "lg:justify-center lg:px-2" : ""}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      isActive ? "text-bloom-300" : ""
                    }`}
                  />
                  <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer — user info card */}
        <div
          className={`border-t border-white/[0.06] p-3 ${
            collapsed ? "lg:px-2" : ""
          }`}
        >
          <div
            className={`flex items-center gap-3 rounded-xl bg-white/[0.03] p-2.5 ring-1 ring-inset ring-white/[0.04] ${
              collapsed ? "lg:justify-center" : ""
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-ocean-400 to-bloom-500 text-xs font-bold uppercase text-white">
              {user?.name?.charAt(0) ?? "U"}
            </div>
            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-sm font-semibold text-ink-100">
                {user?.name ?? "User"}
              </p>
              <p className="truncate text-xs text-ink-500">
                {user?.email ?? ""}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;