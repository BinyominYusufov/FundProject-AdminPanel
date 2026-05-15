import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Loader2, ChevronDown } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type AdminUserRow,
} from "~/shared/api/services";
import {
  Button,
  StatusBadge,
  Pagination,
  confirmDialog,
  toast,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/shared/ui";

const PAGE_SIZE = 20;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type StatusFilter = "all" | "verified" | "unverified" | "blocked";

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.admin.listUsers(page, PAGE_SIZE);
      setUsers(data.results);
      setHasNext(!!data.next);
      setHasPrev(!!data.previous);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = users.filter((u) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "verified") return u.is_verified && !u.is_blocked;
    if (statusFilter === "unverified") return !u.is_verified && !u.is_blocked;
    if (statusFilter === "blocked") return u.is_blocked;
    return true;
  });

  async function handleVerify(u: AdminUserRow) {
    setActingId(u.id);
    try {
      await apiService.admin.verifyUser(u.id);
      toast.success(`Verified ${u.username}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to verify user"));
    } finally {
      setActingId(null);
    }
  }

  async function handleBlock(u: AdminUserRow) {
    const ok = await confirmDialog({
      title: `Block ${u.username}?`,
      description: "This user will lose access until they are unblocked.",
      confirmLabel: "Block user",
      variant: "destructive",
    });
    if (!ok) return;
    setActingId(u.id);
    try {
      await apiService.admin.blockUser(u.id);
      toast.success(`Blocked ${u.username}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to block user"));
    } finally {
      setActingId(null);
    }
  }

  async function handleUnblock(u: AdminUserRow) {
    setActingId(u.id);
    try {
      await apiService.admin.unblockUser(u.id);
      toast.success(`Unblocked ${u.username}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to unblock user"));
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Users</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
            Manage user accounts and verification
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="h-9 w-[160px]">
              <SelectValue />
              <ChevronDown className="h-3.5 w-3.5 opacity-50" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All users</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="unverified">Unverified</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-sm text-red-500">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No users found</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => {
                  const acting = actingId === u.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="tabular-nums text-gray-500">{u.id}</TableCell>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-gray-600 dark:text-slate-300">{u.username}</TableCell>
                      <TableCell className="text-gray-600 dark:text-slate-300">{u.email ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={u.is_verified ? "verified" : "unverified"} />
                          {u.is_blocked && <StatusBadge status="blocked" />}
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-500 dark:text-slate-400">{formatDate(u.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {acting ? (
                            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                          ) : (
                            <>
                              {!u.is_verified && (
                                <Button size="sm" variant="outline" onClick={() => handleVerify(u)}>
                                  Verify
                                </Button>
                              )}
                              {u.is_blocked ? (
                                <Button size="sm" variant="outline" onClick={() => handleUnblock(u)}>
                                  Unblock
                                </Button>
                              ) : (
                                <Button size="sm" variant="destructive" onClick={() => handleBlock(u)}>
                                  Block
                                </Button>
                              )}
                              <Link
                                to={`/admin/users/${u.id}/donations`}
                                className="inline-flex h-8 items-center rounded-md border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                Donations
                              </Link>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              page={page}
              hasNext={hasNext}
              hasPrev={hasPrev}
              onPageChange={setPage}
              disabled={loading}
            />
          </>
        )}
      </div>
    </div>
  );
}
