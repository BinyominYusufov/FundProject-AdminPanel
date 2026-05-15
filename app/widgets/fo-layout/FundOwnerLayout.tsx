import { useEffect } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Wallet,
  DollarSign,
  User as UserIcon,
  Heart,
  LogOut,
} from "lucide-react";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { logout as logoutAction } from "~/features/auth";
import apiService from "~/shared/api/services";
import { toast } from "~/shared/ui";

const nav = [
  { to: "/fund-owner/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/fund-owner/funds", icon: Wallet, label: "My Funds" },
  { to: "/fund-owner/donations", icon: DollarSign, label: "Donations" },
  { to: "/fund-owner/profile", icon: UserIcon, label: "Profile" },
];

export default function FundOwnerLayout() {
  const { isAuthenticated, role, user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  useEffect(() => {
    if (!token || !isAuthenticated) return;
    if (role && role !== "FUND_OWNER") navigate("/login", { replace: true });
  }, [token, isAuthenticated, role, navigate]);

  if (!token || !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role !== "FUND_OWNER") {
    return <Navigate to="/login" replace />;
  }

  async function handleLogout() {
    const refresh =
      typeof window !== "undefined" ? localStorage.getItem("refresh_token") : null;
    if (refresh) {
      try {
        await apiService.logout(refresh);
      } catch {
        /* ignore */
      }
    }
    dispatch(logoutAction());
    toast.success("Signed out");
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef1f5] dark:bg-slate-950">
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-gray-200/60 bg-white dark:border-slate-700/60 dark:bg-slate-900 md:flex">
        <div className="flex h-[60px] items-center gap-2.5 border-b border-gray-100 px-5 dark:border-slate-700/60">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm">
            <Heart className="h-[18px] w-[18px] fill-white text-white" />
          </div>
          <div>
            <p className="text-[15px] font-bold leading-tight text-gray-900 dark:text-white">Payvast</p>
            <p className="text-[11px] text-gray-500 dark:text-slate-400">Fund Owner</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-0.5">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/fund-owner/funds"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                      isActive
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    )
                  }
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-gray-200/60 bg-white px-5 dark:border-slate-700/60 dark:bg-slate-900">
          <div className="md:hidden flex items-center gap-2">
            <Heart className="h-5 w-5 text-emerald-500 fill-emerald-500" />
            <span className="font-semibold">Payvast</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[13px] font-semibold text-gray-900 dark:text-white">{user?.name ?? "—"}</p>
              <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-slate-400">Fund Owner</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-[13px] font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-[#f8f9fb] p-5 md:p-6 dark:bg-slate-950/50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
