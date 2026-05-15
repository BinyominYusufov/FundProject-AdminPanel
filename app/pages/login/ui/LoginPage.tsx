import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Heart, Eye, EyeOff, Loader2, Shield, Building2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { loginSuccess } from "~/features/auth";
import apiService, { apiErrorMessage } from "~/shared/api/services";
import { toast } from "~/shared/ui";

type SelectedRole = "admin" | "fund_owner";

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<SelectedRole>("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (role === "ADMIN") navigate("/dashboard", { replace: true });
    else if (role === "FUND_OWNER") navigate("/fund-owner/dashboard", { replace: true });
  }, [isAuthenticated, role, navigate]);

  function clearAuthStorage() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("auth");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await apiService.login(username.trim(), password);
      const userRole = data.user.role;

      if (typeof window !== "undefined") {
        localStorage.setItem("access", data.tokens.access);
        localStorage.setItem("refresh", data.tokens.refresh);
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      if (selectedRole === "admin") {
        if (userRole !== "admin") {
          clearAuthStorage();
          const msg = "This account is not an Admin";
          setError(msg);
          toast.error(msg);
          return;
        }
        dispatch(
          loginSuccess({
            user: { ...data.user, role: "admin" },
            access: data.tokens.access,
            refresh: data.tokens.refresh,
          })
        );
        toast.success("Welcome back");
        navigate("/dashboard", { replace: true });
        return;
      }

      if (userRole !== "fund_owner") {
        clearAuthStorage();
        const msg = "This account is not a Fund Owner";
        setError(msg);
        toast.error(msg);
        return;
      }
      dispatch(
        loginSuccess({
          user: { ...data.user, role: "fund_owner" },
          access: data.tokens.access,
          refresh: data.tokens.refresh,
        })
      );
      toast.success("Welcome back");
      navigate("/fund-owner/dashboard", { replace: true });
    } catch (err) {
      const isNetwork =
        typeof err === "object" &&
        err !== null &&
        // axios marks network errors with no response
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err as any).response === undefined &&
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err as any).request !== undefined;
      const msg = isNetwork
        ? "Connection error, try again"
        : apiErrorMessage(err, "Sign in failed. Check your credentials and try again.");
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const buttonLabel = selectedRole === "admin" ? "Login as Admin" : "Login as Fund Owner";

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/20">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-700" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-32 right-16 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        </div>
        <div className="relative z-10 px-16 text-white max-w-lg">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <Heart className="h-7 w-7 fill-white text-white" />
          </div>
          <h1 className="mb-4 text-4xl font-bold leading-tight">Payvast</h1>
          <p className="text-lg leading-relaxed text-emerald-100">
            Manage your charitable funds, track donations, and make a difference — all from one dashboard.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm">
              <Heart className="h-5 w-5 fill-white text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">Payvast</span>
          </div>

          <h2 className="mb-1.5 text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
          <p className="mb-6 text-sm text-gray-500 dark:text-slate-400">Sign in to your account to continue</p>

          <div
            role="tablist"
            aria-label="Account type"
            className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-slate-700 dark:bg-slate-800/60"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === "admin"}
              onClick={() => setSelectedRole("admin")}
              className={
                "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-all " +
                (selectedRole === "admin"
                  ? "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                  : "text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200")
              }
            >
              <Shield className="h-4 w-4" />
              Admin
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === "fund_owner"}
              onClick={() => setSelectedRole("fund_owner")}
              className={
                "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-all " +
                (selectedRole === "fund_owner"
                  ? "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                  : "text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200")
              }
            >
              <Building2 className="h-4 w-4" />
              Fund Owner
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Username</label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="flex h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="flex h-11 w-full rounded-xl border border-gray-200 bg-white px-4 pr-11 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-600 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {buttonLabel}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
