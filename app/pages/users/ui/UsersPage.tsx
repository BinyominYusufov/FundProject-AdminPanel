import { useState } from "react";
import {
  Users as UsersIcon, ShieldCheck, Clock, Ban,
  Download, MoreVertical, Loader2, ChevronLeft, ChevronRight,
} from "lucide-react";
import {
  Badge, Skeleton, Button, Avatar, AvatarFallback,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  Separator,
  confirmDialog, toast,
} from "~/shared/ui";
import { useNavigate } from "react-router";
import { cn } from "~/shared/lib/cn";
import { formatCurrencySpaced, formatNumber } from "~/shared/lib/format";
import {
  useGetUsersQuery,
  useGetUserStatsQuery,
  useVerifyUserMutation,
  useBlockUserMutation,
  useUnblockUserMutation,
  type User,
} from "~/entities/user";

const PAGE_SIZE = 8;

function hashHue(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  const hues = [216, 142, 45, 199, 262, 180, 330];
  return hues[Math.abs(h) % hues.length]!;
}

function getAvatarColor(id: string) {
  const hue = hashHue(id);
  return `hsl(${hue} 65% 46%)`;
}

function formatJoined(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function queryErrorMessage(err: unknown): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "data" in err &&
    typeof (err as { data?: unknown }).data === "object" &&
    (err as { data?: { detail?: unknown } }).data !== null
  ) {
    const detail = (err as { data?: { detail?: unknown } }).data?.detail;
    if (typeof detail === "string") return detail;
  }
  return "Failed to load users";
}

export default function UsersPage() {
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [actionTarget, setActionTarget] = useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useGetUsersQuery({
    page: currentPage,
    status: filter,
    limit: PAGE_SIZE,
  });
  const { data: stats, isLoading: statsLoading } = useGetUserStatsQuery();
  const [verifyUser, { isLoading: isVerifying }] = useVerifyUserMutation();
  const [blockUser, { isLoading: isBlocking }] = useBlockUserMutation();
  const [unblockUser, { isLoading: isUnblocking }] = useUnblockUserMutation();

  const users = data?.users ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const isBusy = isVerifying || isBlocking || isUnblocking;

  const navigate = useNavigate();

  async function handleVerify(id: string) {
    setActionTarget(id);
    try {
      await verifyUser(id).unwrap();
      toast.success("User verified successfully");
    } catch {
      toast.error("Failed to verify user");
    } finally {
      setActionTarget(null);
    }
  }

  async function handleBlock(id: string) {
    const ok = await confirmDialog({
      title: "Block this user?",
      description: "The user will lose access until you unblock them.",
      confirmLabel: "Block",
      variant: "destructive",
    });
    if (!ok) return;
    setActionTarget(id);
    try {
      await blockUser(id).unwrap();
      toast.success("User blocked");
    } catch {
      toast.error("Failed to block user");
    } finally {
      setActionTarget(null);
    }
  }

  async function handleUnblock(id: string) {
    setActionTarget(id);
    try {
      await unblockUser(id).unwrap();
      toast.success("User unblocked");
    } catch {
      toast.error("Failed to unblock user");
    } finally {
      setActionTarget(null);
    }
  }

  function handleViewDonations(id: string) {
    navigate(`/users/${id}/donations`);
  }

  const rangeStart = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, totalCount);

  const kpiCards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: UsersIcon, iconBg: "bg-red-100 dark:bg-red-500/15", iconColor: "text-red-500" },
    { label: "Verified", value: stats?.verified ?? 0, icon: ShieldCheck, iconBg: "bg-emerald-100 dark:bg-emerald-500/15", iconColor: "text-emerald-500" },
    { label: "Pending", value: stats?.pending ?? 0, icon: Clock, iconBg: "bg-amber-100 dark:bg-amber-500/15", iconColor: "text-amber-500" },
    { label: "Blocked", value: stats?.blocked ?? 0, icon: Ban, iconBg: "bg-red-100 dark:bg-red-500/15", iconColor: "text-red-500" },
  ];

  const loadError = isError ? queryErrorMessage(error) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">User Management</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">Manage users and verification status</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={filter}
            onValueChange={(v) => {
              setFilter(v);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[130px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:border-slate-700/50 dark:bg-slate-800">
              <SelectValue placeholder="All Users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="unverified">Unverified</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
          <Button className="rounded-xl text-[13px] font-semibold h-9 px-4 gap-2">
            <Download className="h-3.5 w-3.5" />
            Export Users
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[90px] rounded-2xl" />
            ))
          : kpiCards.map((card) => (
              <div
                key={card.label}
                className="flex items-center gap-4 rounded-2xl border border-gray-200/60 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
              >
                <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl shrink-0", card.iconBg)}>
                  <card.icon className={cn("h-5 w-5", card.iconColor)} />
                </div>
                <div>
                  <p className="text-[22px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
                    {formatNumber(card.value)}
                  </p>
                  <p className="text-[12px] text-gray-500 dark:text-slate-400">{card.label}</p>
                </div>
              </div>
            ))}
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[64px] w-full rounded-lg" />
            ))}
          </div>
        ) : loadError ? (
          <div className="p-12 text-center text-sm text-red-500">{loadError}</div>
        ) : users.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">No users found</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100 dark:bg-slate-800/50 dark:hover:bg-slate-800/50 dark:border-slate-700/50">
                  <TableHead className="w-[22%]">User</TableHead>
                  <TableHead className="w-[13%]">Joined</TableHead>
                  <TableHead className="w-[16%]">Activity</TableHead>
                  <TableHead className="w-[13%]">Total Donated</TableHead>
                  <TableHead className="w-[18%]">Status</TableHead>
                  <TableHead className="w-[18%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: User) => {
                  const initials = user.name.split(" ").map((n) => n[0]).join("");
                  const isThisTarget = actionTarget === user.id;
                  const avatarStyle = { backgroundColor: getAvatarColor(user.id) };

                  return (
                    <TableRow key={user.id} className={cn(isThisTarget && isBusy && "opacity-50", isFetching && "opacity-80")}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 shrink-0">
                            <AvatarFallback
                              className="text-[11px] font-bold text-white"
                              style={avatarStyle}
                            >
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
                            <p className="text-[12px] text-gray-400 dark:text-slate-500 truncate">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-[13px] text-gray-500 dark:text-slate-400">
                        {formatJoined(user.joinedAt)}
                      </TableCell>

                      <TableCell>
                        <div>
                          <p className="text-[13px] text-gray-900 dark:text-white">{user.campaignCount} campaigns</p>
                          <p className="text-[12px] text-gray-400 dark:text-slate-500">{user.donationCount} donations</p>
                        </div>
                      </TableCell>

                      <TableCell className="tabular-nums font-bold text-emerald-600">
                        {formatCurrencySpaced(user.totalDonated)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {user.verificationStatus === "verified" ? (
                            <Badge variant="success" className="gap-1">
                              <ShieldCheck className="h-3 w-3" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="warning" className="gap-1">
                              <Clock className="h-3 w-3" />
                              Unverified
                            </Badge>
                          )}
                          {user.blocked && (
                            <Badge variant="destructive" className="gap-1">
                              <Ban className="h-3 w-3" />
                              Blocked
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        {isThisTarget && isBusy ? (
                          <div className="flex items-center justify-end">
                            <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-slate-500" />
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            {user.verificationStatus === "unverified" && !user.blocked && (
                              <button
                                className="h-8 rounded-lg px-3 text-[12px] font-medium text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-50 dark:hover:bg-emerald-500/10"
                                onClick={() => handleVerify(user.id)}
                                disabled={isBusy || isFetching}
                              >
                                Verify
                              </button>
                            )}

                            {!user.blocked ? (
                              <button
                                className="h-8 rounded-lg bg-red-50 px-3 text-[12px] font-medium text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50 dark:bg-red-500/10 dark:hover:bg-red-500/20"
                                onClick={() => handleBlock(user.id)}
                                disabled={isBusy || isFetching}
                              >
                                Block
                              </button>
                            ) : (
                              <button
                                className="h-8 rounded-lg bg-gray-100 px-3 text-[12px] font-medium text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-400"
                                onClick={() => handleUnblock(user.id)}
                                disabled={isBusy || isFetching}
                              >
                                Unblock
                              </button>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-400"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 rounded-xl p-1 dark:bg-slate-800 dark:border-slate-700">
                                <DropdownMenuItem className="rounded-lg text-[13px]">
                                  View Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="rounded-lg text-[13px]"
                                  onClick={() => handleViewDonations(user.id)}
                                >
                                  View Donations
                                </DropdownMenuItem>
                                {user.verificationStatus === "unverified" && (
                                  <DropdownMenuItem
                                    className="rounded-lg text-[13px] text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-500/10"
                                    onClick={() => handleVerify(user.id)}
                                  >
                                    Verify User
                                  </DropdownMenuItem>
                                )}
                                <Separator className="my-1" />
                                {!user.blocked ? (
                                  <DropdownMenuItem
                                    className="rounded-lg text-[13px] text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-500/10"
                                    onClick={() => handleBlock(user.id)}
                                  >
                                    Block User
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem
                                    className="rounded-lg text-[13px]"
                                    onClick={() => handleUnblock(user.id)}
                                  >
                                    Unblock User
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100/60 px-5 py-3 dark:border-slate-700/50">
                <p className="text-[13px] text-gray-500 dark:text-slate-400">
                  Showing {rangeStart}–{rangeEnd} of {totalCount}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1 || isFetching}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="h-8 w-8 rounded-lg border-gray-200/60 p-0 dark:border-slate-700/50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages || isFetching}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="h-8 w-8 rounded-lg border-gray-200/60 p-0 dark:border-slate-700/50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
