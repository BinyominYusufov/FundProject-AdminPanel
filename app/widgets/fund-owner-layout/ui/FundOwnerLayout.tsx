import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { FundOwnerSidebar } from "~/widgets/fund-owner-sidebar/ui/FundOwnerSidebar";
import { FundOwnerHeader } from "~/widgets/fund-owner-header/ui/FundOwnerHeader";
import { TooltipProvider } from "~/shared/ui";
import apiService, { apiErrorMessage } from "~/shared/api/services";
import {
  hydrateSession,
  resetSession,
  setSessionError,
  setSessionLoading,
} from "~/features/fund-owner";
import { logout as logoutAction } from "~/features/auth";
import { logoutRequest } from "~/shared/lib/logoutRequest";
import { toast } from "~/shared/ui";

const PROFILE_PATH = "/fund-owner/profile";

export default function FundOwnerLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const collapsed = useAppSelector((state) => state.sidebar.collapsed);
  const role = useAppSelector((state) => state.auth.role);
  const session = useAppSelector((state) => state.fundOwnerSession);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  useEffect(() => {
    if (!token || role !== "FUND_OWNER") return;
    let cancelled = false;

    async function load() {
      dispatch(setSessionLoading(true));
      try {
        const [meRes, profileRes] = await Promise.allSettled([
          apiService.users.getMe(),
          apiService.fundOwner.getProfile(),
        ]);
        if (cancelled) return;

        const me = meRes.status === "fulfilled" ? meRes.value : null;
        const profile = profileRes.status === "fulfilled" ? profileRes.value : null;

        if (me?.is_blocked) {
          await logoutRequest();
          dispatch(logoutAction());
          dispatch(resetSession());
          toast.error("Your account has been blocked");
          navigate("/login", { replace: true });
          return;
        }

        dispatch(hydrateSession({ me, profile }));

        const failed = [meRes, profileRes].find((r) => r.status === "rejected");
        if (failed && failed.status === "rejected") {
          dispatch(setSessionError(apiErrorMessage(failed.reason, "Failed to load session")));
        }
      } finally {
        if (!cancelled) dispatch(setSessionLoading(false));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [dispatch, navigate, role, token]);

  if (!token || role !== "FUND_OWNER") {
    return <Navigate to="/login" replace />;
  }

  const showProfileGate =
    session.loaded &&
    !session.isProfileComplete &&
    !location.pathname.startsWith(PROFILE_PATH);

  return (
    <TooltipProvider>
      <div className="h-screen overflow-hidden bg-[#eef1f5] dark:bg-slate-950 p-2 sm:p-2.5 md:p-3 lg:p-4 transition-colors duration-300">
        <div
          className={cn(
            "mx-auto flex h-full max-w-[1600px] overflow-hidden rounded-2xl bg-white dark:bg-slate-900 transition-colors duration-300",
            "shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_2px_8px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)]",
            "dark:shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_2px_8px_rgba(0,0,0,0.3)]"
          )}
        >
          <aside
            className={cn(
              "hidden shrink-0 flex-col border-r border-gray-100 dark:border-slate-700/50 md:flex transition-[width] duration-300 ease-in-out",
              collapsed ? "w-[68px]" : "w-[252px]"
            )}
          >
            <FundOwnerSidebar />
          </aside>

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <FundOwnerHeader />
            <main className="flex-1 overflow-y-auto bg-[#f8f9fb] dark:bg-slate-950/50 p-5 md:p-6 lg:p-7 transition-colors duration-300">
              {session.loading && !session.loaded ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  {showProfileGate && (
                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-[13px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="flex-1">
                        <p className="font-semibold">Complete your organization profile before creating a fund.</p>
                        <p className="mt-0.5 text-[12px] text-amber-700 dark:text-amber-300">
                          Head to{" "}
                          <button
                            type="button"
                            onClick={() => navigate(PROFILE_PATH)}
                            className="underline underline-offset-2 hover:text-amber-900"
                          >
                            Profile
                          </button>{" "}
                          to add your organization details.
                        </p>
                      </div>
                    </div>
                  )}
                  <Outlet />
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
