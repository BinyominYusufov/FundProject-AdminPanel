import { useCallback, useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type AdminCampaignRow,
} from "~/shared/api/services";
import {
  Button,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  confirmDialog,
  toast,
} from "~/shared/ui";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminCampaignsPage() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AdminCampaignRow[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.admin.listCampaigns(page);
      setRows(data.results);
      setHasNext(!!data.next);
      setHasPrev(!!data.previous);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load campaigns"));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(row: AdminCampaignRow) {
    const ok = await confirmDialog({
      title: "Delete campaign?",
      description: `This will permanently delete "${row.name}". This action cannot be undone.`,
      confirmLabel: "Delete",
      variant: "destructive",
    });
    if (!ok) return;
    setActingId(row.id);
    try {
      await apiService.admin.deleteCampaign(row.id);
      toast.success(`Deleted ${row.name}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to delete campaign"));
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Campaigns</h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Manage all campaigns on the platform
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-sm text-red-500">{error}</div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No campaigns</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const acting = actingId === row.id;
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="tabular-nums text-gray-500">{row.id}</TableCell>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="text-gray-600 dark:text-slate-300">{row.organization_name}</TableCell>
                      <TableCell className="text-gray-500">{formatDate(row.created_at)}</TableCell>
                      <TableCell className="text-right">
                        {acting ? (
                          <Loader2 className="ml-auto h-4 w-4 animate-spin text-gray-400" />
                        ) : (
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        )}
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
