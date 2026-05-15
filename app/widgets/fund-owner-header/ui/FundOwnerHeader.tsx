import { useState } from "react";
import { useNavigate } from "react-router";
import { Menu, Search, Bell, LogOut, User, Settings, Moon, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { toggleMobileOpen } from "~/features/sidebar";
import { logout } from "~/features/auth";
import { resetSession } from "~/features/fund-owner";
import { logoutRequest } from "~/shared/lib/logoutRequest";
import { toggleTheme } from "~/features/theme";
import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "~/shared/ui";

function readLocalUserName(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw) as { name?: string };
      if (parsed?.name) return parsed.name;
    }
  } catch {
    /* ignore */
  }
  try {
    const raw = localStorage.getItem("auth");
    if (raw) {
      const parsed = JSON.parse(raw) as { user?: { name?: string } };
      if (parsed?.user?.name) return parsed.user.name;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function FundOwnerHeader() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const theme = useAppSelector((state) => state.theme.mode);
  const [notificationCount] = useState(0);

  const displayName = user?.name ?? readLocalUserName() ?? "Fund Owner";
  const computedInitials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "FO";
  const initials = user?.initials ?? computedInitials;

  async function handleLogout() {
    await logoutRequest();
    dispatch(logout());
    dispatch(resetSession());
    navigate("/login", { replace: true });
  }

  return (
    <header className="flex h-[60px] shrink-0 items-center gap-4 border-b border-gray-100/80 dark:border-slate-700/50 bg-white dark:bg-slate-900 px-4 md:px-6 transition-colors duration-300">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden shrink-0 text-gray-500 dark:text-slate-400"
        onClick={() => dispatch(toggleMobileOpen())}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="relative flex-1 max-w-[420px]">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
        <input
          type="search"
          placeholder="Search funds or donations..."
          className="flex h-10 w-full rounded-xl border-0 bg-gray-50/80 dark:bg-slate-800 pl-10 pr-4 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-all focus:bg-gray-100 dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          Fund Owner
        </span>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => dispatch(toggleTheme())}
          className="h-10 w-10 rounded-xl text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
        >
          {theme === "dark" ? (
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
          ) : (
            <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 rounded-xl text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
              {notificationCount}
            </span>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 w-10 rounded-xl p-0 hover:bg-gray-50 dark:hover:bg-slate-800">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-emerald-500 text-white text-[13px] font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5 dark:bg-slate-800 dark:border-slate-700">
            <DropdownMenuLabel className="px-2.5 py-2">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">{displayName}</span>
                <span className="text-xs text-gray-500 dark:text-slate-400">{user?.email || ""}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1 dark:bg-slate-700" />
            <DropdownMenuItem
              className="rounded-lg px-2.5 py-2 text-gray-700 dark:text-slate-300 dark:focus:bg-slate-700 cursor-pointer"
              onClick={() => navigate("/fund-owner/profile")}
            >
              <User className="mr-2.5 h-4 w-4 text-gray-400 dark:text-slate-500" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="rounded-lg px-2.5 py-2 text-gray-700 dark:text-slate-300 dark:focus:bg-slate-700 cursor-pointer"
              onClick={() => navigate("/fund-owner/profile")}
            >
              <Settings className="mr-2.5 h-4 w-4 text-gray-400 dark:text-slate-500" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 dark:bg-slate-700" />
            <DropdownMenuItem
              className="rounded-lg px-2.5 py-2 text-red-600 dark:text-red-400 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-500/10 cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="mr-2.5 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
