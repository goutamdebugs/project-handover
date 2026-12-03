import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../redux/store";
import { setLogout } from "../../redux/slice/authSlice";
import { useClickOutside } from "../../hooks/useClickOutside";
import IconButton from "../ui/IconButton";
import {
  MenuIcon,
  SearchIcon,
  UserIcon,
  LogoutIcon,
  ChevronDownIcon,
} from "../ui/Icons";

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useClickOutside(searchRef, () => setSearchOpen(false));
  useClickOutside(accountRef, () => setAccountOpen(false));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch(setLogout());
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-ink-950/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <IconButton label="Toggle menu" onClick={onMenuClick}>
          <MenuIcon />
        </IconButton>
        <div className="hidden min-w-0 sm:block">
          <h2 className="truncate text-sm font-semibold text-ink-100">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h2>
          <p className="truncate text-xs text-ink-500">
            Here's what's happening in your workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className="relative" ref={searchRef}>
          <IconButton
            label="Search"
            active={searchOpen}
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setAccountOpen(false);
            }}
          >
            <SearchIcon />
          </IconButton>

          {searchOpen && (
            <div className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-white/[0.08] bg-ink-900 p-3 shadow-2xl shadow-black/60">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                <input
                  autoFocus
                  placeholder="Search users, pages…"
                  className="h-10 w-full rounded-lg bg-ink-850 pl-9 pr-3 text-sm text-ink-100 placeholder:text-ink-500 focus:outline-none focus:ring-2 focus:ring-bloom-500/30"
                />
              </div>
              <p className="px-2 py-3 text-center text-xs text-ink-500">
                Start typing to see results
              </p>
            </div>
          )}
        </div>

        <div className="relative" ref={accountRef}>
          <button
            onClick={() => {
              setAccountOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            className="ml-1 flex h-10 items-center gap-2 rounded-xl pl-1 pr-2 transition-colors hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-bloom-400/50"
            aria-label="Account menu"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-ocean-400 to-bloom-500 text-xs font-bold text-white uppercase">
              {user?.name?.charAt(0) ?? <UserIcon className="h-4 w-4" />}
            </span>
            <ChevronDownIcon
              className={`hidden h-4 w-4 text-ink-400 transition-transform sm:block ${
                accountOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {accountOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900 shadow-2xl shadow-black/60">
              <div className="border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
                <p className="truncate text-sm font-semibold text-ink-100">
                  {user?.name ?? "User"}
                </p>
                <p className="truncate text-xs text-ink-400">{user?.email ?? ""}</p>
              </div>
              <div className="p-1.5">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200"
                >
                  <LogoutIcon className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;