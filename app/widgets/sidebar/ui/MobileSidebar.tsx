import { NavLink, useLocation } from "react-router";
import {
  LayoutDashboard,
  Heart,
  DollarSign,
  Users,
  FileText,
  BarChart3,
  Settings,
} from "lucide-react";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { setMobileOpen } from "~/features/sidebar";
import { Sheet, SheetContent, ScrollArea } from "~/shared/ui";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/campaigns", icon: Heart, label: "Campaigns" },
  { to: "/donations", icon: DollarSign, label: "Donations" },
  { to: "/users", icon: Users, label: "Users" },
  { to: "/fund-applications", icon: FileText, label: "Fund Applications" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
  { to: "/settings", icon: Settings, label: "Settings" },
] as const;

export function MobileSidebar() {
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector((state) => state.sidebar.mobileOpen);
  const location = useLocation();

  return (
    <Sheet open={mobileOpen} onOpenChange={(open) => dispatch(setMobileOpen(open))}>
      <SheetContent side="left" className="w-[260px] p-0 dark:bg-slate-900 dark:border-slate-700/50">
        <div className="flex h-[60px] items-center border-b border-gray-100/80 dark:border-slate-700/50 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm shadow-emerald-500/20">
              <Heart className="h-[18px] w-[18px] text-white fill-white" />
            </div>
            <span className="text-[16px] font-bold tracking-tight text-gray-900 dark:text-white">Payvast Admin</span>
          </div>
        </div>
        <ScrollArea className="h-[calc(100vh-60px)] py-3">
          <nav className="flex flex-col gap-0.5 px-3">
            {navItems.map((item) => {
              const isActive = item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => dispatch(setMobileOpen(false))}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200",
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shadow-[0_0_0_1px_rgba(16,185,129,0.08)]"
                      : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-800 dark:hover:text-slate-200"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0",
                      isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-slate-500 group-hover:text-gray-600 dark:group-hover:text-slate-300"
                    )}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
