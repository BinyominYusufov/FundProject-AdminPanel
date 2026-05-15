import { Navigate, Outlet } from "react-router";
import { cn } from "~/shared/lib/cn";
import { useAppSelector } from "~/store/hooks";
import { Sidebar, MobileSidebar } from "~/widgets/sidebar";
import { Header } from "~/widgets/header";
import { TooltipProvider } from "~/shared/ui";

export default function DashboardLayout() {
  const collapsed = useAppSelector((state) => state.sidebar.collapsed);
  const role = useAppSelector((state) => state.auth.role);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  if (!token || role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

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
            <Sidebar />
          </aside>

          <MobileSidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto bg-[#f8f9fb] dark:bg-slate-950/50 p-5 md:p-6 lg:p-7 transition-colors duration-300">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
