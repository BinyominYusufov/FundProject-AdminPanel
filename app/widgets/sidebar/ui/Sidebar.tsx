import React from "react";
import { NavLink, useLocation } from "react-router";
import {
  LayoutDashboard,
  Heart,
  DollarSign,
  Users,
  FileText,
  Inbox,
  BarChart3,
  Settings,
  ChevronLeft,
} from "lucide-react";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { toggleCollapsed } from "~/features/sidebar";
import { ScrollArea, Button } from "~/shared/ui";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/campaigns", icon: Heart, label: "Campaigns" },
  { to: "/donations", icon: DollarSign, label: "Donations" },
  { to: "/users", icon: Users, label: "Users" },
  { to: "/help-applications", icon: Inbox, label: "Help Forms" },
  { to: "/fund-applications", icon: FileText, label: "Fund Applications" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
  { to: "/settings", icon: Settings, label: "Settings" },
] as const;

function SidebarContent({ collapsed }: { collapsed: boolean }) {
  const location = useLocation();

  return (
    <ScrollArea className="flex-1 py-3">
      <nav className={cn("flex flex-col gap-0.5", collapsed ? "px-2" : "px-3")}>
        {navItems.map((item) => {
          const isActive = item.to === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200",
                collapsed && "justify-center px-2.5",
                isActive
                  ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shadow-[0_0_0_1px_rgba(16,185,129,0.08)]"
                  : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-800 dark:hover:text-slate-200"
              )}
            >
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors duration-200",
                  isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-slate-500 group-hover:text-gray-600 dark:group-hover:text-slate-300"
                )}
                strokeWidth={isActive ? 2.2 : 1.8}
              />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </ScrollArea>
  );
}

const MemoizedSidebarContent = React.memo(SidebarContent);

export function Sidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.sidebar.collapsed);

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className={cn(
        "flex h-[60px] shrink-0 items-center border-b border-gray-100/80 dark:border-slate-700/50 px-4",
        collapsed && "justify-center px-2"
      )}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm shadow-emerald-500/20">
            <Heart className="h-[18px] w-[18px] text-white fill-white" />
          </div>
          {!collapsed && (
            <span className="text-[16px] font-bold tracking-tight text-gray-900 dark:text-white">
              Payvast Admin
            </span>
          )}
        </div>
      </div>

      <MemoizedSidebarContent collapsed={collapsed} />

      <div className="shrink-0 border-t border-gray-100/80 dark:border-slate-700/50 p-2.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => dispatch(toggleCollapsed())}
          className={cn(
            "h-8 w-full rounded-lg text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800",
            collapsed && "w-8"
          )}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform duration-300", collapsed && "rotate-180")} />
        </Button>
      </div>
    </div>
  );
}
