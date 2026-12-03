import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../redux/store";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { UserIcon, SparkIcon, ArrowRightIcon } from "../../components/ui/Icons";

const DashboardPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-plum-900 via-plum-800 to-bloom-700 p-6 shadow-2xl shadow-black/40 sm:p-8">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-bloom-400/25 blur-3xl" />
        <div className="absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-ember-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-lg font-bold text-white ring-1 ring-inset ring-white/20 backdrop-blur-sm">
              {initials}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bloom-200">
                Workspace
              </p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
              </h1>
              <p className="mt-1 text-sm text-white/70">
                Here's a quick look at your day at HandOver.
              </p>
            </div>
          </div>

          <Button
            variant="bloom"
            onClick={() => navigate("/users")}
            className="ring-1 ring-inset ring-white/20"
          >
            <SparkIcon className="h-4 w-4" />
            Continue
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bloom-500/15 text-bloom-300 ring-1 ring-inset ring-bloom-500/20">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Signed in as
              </p>
              <p className="mt-1 truncate text-base font-semibold text-ink-100">
                {user?.name ?? "—"}
              </p>
              <p className="truncate text-xs text-ink-400">{user?.email ?? ""}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ember-500/15 text-ember-300 ring-1 ring-inset ring-ember-500/20">
              <SparkIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                Role
              </p>
              <p className="mt-1 truncate text-base font-semibold text-ink-100">
                {user?.role?.name ?? "—"}
              </p>
              <p className="truncate text-xs text-ink-400">
                {user?.role?.description ?? "Access level"}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ocean-500/20 text-ocean-300 ring-1 ring-inset ring-ocean-400/25">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                User ID
              </p>
              <p className="mt-1 truncate text-base font-semibold text-ink-100">
                #{user?.id ?? "—"}
              </p>
              <p className="truncate text-xs text-ink-400">System identifier</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink-100">Quick actions</h2>
            <p className="mt-1 text-sm text-ink-400">
              Add a new team member, review the directory, or open a workspace.
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate("/create-user")}>
            Create user
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;