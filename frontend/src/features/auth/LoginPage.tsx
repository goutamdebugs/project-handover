import React, {
  useState,
  useEffect,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
// loginUserPermissions is exported from api — we call it once after successful login
import { loginService, loginUserPermissions } from "../../api";
import type { ILoginRequest } from "../../types/auth.type";
import type { RootState } from "../../redux/store";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Alert from "../../components/ui/Alert";
import {
  MailIcon,
  LockIcon,
  ArrowRightIcon,
  SparkIcon,
} from "../../components/ui/Icons";
import heroImg from "../../assets/hero.png";
// Save permission strings into localStorage (utility lives in checkPermissionUser.Utils)
import { setUserPermissions } from "../../utils/checkPermissionUser.Utils";

const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const islogin = useSelector((state: RootState) => state.auth.islogin);

  const [formData, setFormData] = useState<ILoginRequest>({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (islogin) navigate("/dashboard", { replace: true });
  }, [islogin, navigate]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    try {
      // Step 1: Call login API
      const response = await loginService(dispatch, formData);

      if (response.Success) {
        // Step 2: Fetch permissions ONE TIME after login and store in localStorage
        try {
          const permRes = await loginUserPermissions(dispatch);

          // Response shape: { Success: true, Result: ["Auth.User.View", ...] }
          if (permRes.Success && Array.isArray(permRes.Result)) {
            setUserPermissions(permRes.Result);
          } else {
            setUserPermissions([]); // avoid stale permissions
          }
        } catch {
          // If permission fetch fails, don't block login — save empty list
          setUserPermissions([]);
        }

        // Step 3: Navigate → all protected pages remount → hasPermission() reads fresh data
        navigate("/dashboard", { replace: true });
      } else {
        setErrorMessage(response.Error || "Login failed");
      }
    } catch {
      setErrorMessage("An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={heroImg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-plum-900/90 to-bloom-700/60" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bloom-400 to-ember-500 text-sm font-black shadow-lg shadow-bloom-500/30">
              H
            </div>
            <span className="text-lg font-bold tracking-tight text-ink-100">
              HandOver
            </span>
          </div>

          <div className="max-w-md">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bloom-300">
              Daily Bloom
            </p>
            <h1 className="text-5xl font-bold leading-[1.05] tracking-tight text-white">
              Employee
              <br />
              workspace.
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-ink-300">
              Flowers are inspiration of artists, like the whole nature itself.
              We are here to create your new future by following their wisdom.
            </p>
          </div>

          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>© {new Date().getFullYear()} HandOver</span>
            <span className="flex items-center gap-1.5">
              <SparkIcon className="h-3.5 w-3.5" />
              Crafted for teams
            </span>
          </div>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center px-6 py-12 lg:min-h-0">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bloom-400 to-ember-500 text-sm font-black text-white">
              H
            </div>
            <span className="text-lg font-bold tracking-tight text-ink-100">
              HandOver
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-ink-100">
              Sign in
            </h1>
            <p className="mt-2 text-sm text-ink-400">
              Enter your credentials to access your workspace.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5">
              <Alert tone="error" title="Sign in failed">
                {errorMessage}
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="you@company.com"
              value={formData.email}
              onChange={handleChange}
              icon={<MailIcon className="h-4 w-4" />}
              autoComplete="email"
              required
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              icon={<LockIcon className="h-4 w-4" />}
              autoComplete="current-password"
              required
            />

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={submitting}
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
              {!submitting && <ArrowRightIcon className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-ink-500">
            Protected by industry-standard encryption.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;