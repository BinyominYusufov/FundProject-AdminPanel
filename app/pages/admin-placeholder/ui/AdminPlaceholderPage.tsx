import { useNavigate } from "react-router";
import { Shield, ArrowLeft, LogOut } from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { logout } from "~/features/auth";

export default function AdminPlaceholderPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  function handleLogout() {
    dispatch(logout());
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6">
      <div className="text-center max-w-lg">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 mb-6">
          <Shield className="h-10 w-10 text-slate-600 dark:text-slate-400" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Admin Panel
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mb-2">
          Welcome, <span className="font-medium text-gray-700 dark:text-slate-300">{user?.name || "Admin"}</span>
        </p>
        <p className="text-sm text-gray-400 dark:text-slate-500 mb-8">
          This is a placeholder page for the admin dashboard. The admin panel features are available at the root path.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-800 dark:hover:bg-slate-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Go to Admin Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-slate-300 transition-all hover:bg-gray-50 dark:hover:bg-slate-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
