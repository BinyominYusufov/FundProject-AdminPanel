import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { Eye, CheckCircle, XCircle, MoreVertical, Loader2, Trash2, Pause, Play } from "lucide-react";
import {
  Badge, Skeleton, Button,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  Separator,
  confirmDialog, toast,
} from "~/shared/ui";
import { formatCurrency, formatNumber } from "~/shared/lib/format";
import {
  useGetCampaignsQuery,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
  type Campaign,
} from "~/entities/campaign";

const statusVariant: Record<Campaign["status"], "success" | "warning" | "info" | "secondary"> = {
  active: "success",
  pending: "warning",
  completed: "info",
  rejected: "destructive" as "secondary",
};

const categories = ["Medical", "Education", "Emergency", "Infrastructure", "Social"];

export default function CampaignsPage() {
  const navigate = useNavigate();
  const { data: campaigns, isLoading, isError } = useGetCampaignsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateCampaignStatusMutation();
  const [deleteCampaign, { isLoading: isDeleting }] = useDeleteCampaignMutation();
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [actionTarget, setActionTarget] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!campaigns) return [];
    let result = [...campaigns];
    if (statusFilter !== "all") result = result.filter((c) => c.status === statusFilter);
    if (categoryFilter !== "all") result = result.filter((c) => c.category === categoryFilter);
    return result;
  }, [campaigns, statusFilter, categoryFilter]);

  const isBusy = isUpdating || isDeleting;

  async function handleApprove(id: string) {
    setActionTarget(id);
    await updateStatus({ id, status: "active" });
    setActionTarget(null);
  }

  async function handleReject(id: string) {
    setActionTarget(id);
    await updateStatus({ id, status: "rejected" });
    setActionTarget(null);
  }

  async function handlePause(id: string) {
    setActionTarget(id);
    await updateStatus({ id, status: "pending" });
    setActionTarget(null);
  }

  async function handleComplete(id: string) {
    setActionTarget(id);
    await updateStatus({ id, status: "completed" });
    setActionTarget(null);
  }

  async function handleDelete(id: string) {
    const ok = await confirmDialog({
      title: "Delete this campaign?",
      description: "This action cannot be undone.",
      confirmLabel: "Delete",
      variant: "destructive",
    });
    if (!ok) return;
    setActionTarget(id);
    try {
      await deleteCampaign(id).unwrap();
      toast.success("Campaign deleted");
    } catch {
      toast.error("Failed to delete campaign");
    } finally {
      setActionTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Campaign Management</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">Review and manage all fundraising campaigns</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[130px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:border-slate-700/50 dark:bg-slate-800">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-9 w-[150px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:border-slate-700/50 dark:bg-slate-800">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[60px] w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-red-500">Failed to load campaigns</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">No campaigns found</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100 dark:bg-slate-800/50 dark:hover:bg-slate-800/50 dark:border-slate-700/50">
                <TableHead className="w-[28%]">Campaign</TableHead>
                <TableHead className="w-[15%]">Creator</TableHead>
                <TableHead className="w-[24%]">Progress</TableHead>
                <TableHead className="w-[10%]">Status</TableHead>
                <TableHead className="w-[10%] text-right">Donors</TableHead>
                <TableHead className="w-[13%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((campaign) => {
                const progress = campaign.goal > 0
                  ? Math.min((campaign.raised / campaign.goal) * 100, 100)
                  : 0;
                const isThisTarget = actionTarget === campaign.id;

                return (
                  <TableRow
                    key={campaign.id}
                    className={`cursor-pointer ${isThisTarget && isBusy ? "opacity-50" : ""}`}
                    onClick={() => navigate(`/campaigns/${campaign.id}`)}
                  >
                    <TableCell className="font-semibold text-gray-900 dark:text-white">
                      {campaign.name}
                    </TableCell>

                    <TableCell className="text-gray-500 dark:text-slate-400">
                      {campaign.createdBy}
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1.5">
                        <p className="text-[13px] tabular-nums text-gray-700 dark:text-slate-300">
                          <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(campaign.raised)}</span>
                          <span className="text-gray-400 ml-1.5 dark:text-slate-500">of {formatCurrency(campaign.goal)}</span>
                        </p>
                        <div className="h-[5px] w-full max-w-[160px] overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant={statusVariant[campaign.status]}>
                        {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right tabular-nums font-semibold text-gray-900 dark:text-white">
                      {formatNumber(campaign.donorCount)}
                    </TableCell>

                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      {isThisTarget && isBusy ? (
                        <div className="flex items-center justify-end">
                          <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-slate-500" />
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300"
                            onClick={() => navigate(`/campaigns/${campaign.id}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {(campaign.status === "pending" || campaign.status === "rejected") && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:text-slate-500 dark:hover:bg-emerald-500/10"
                              onClick={() => handleApprove(campaign.id)}
                              disabled={isBusy}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}

                          {campaign.status === "active" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:text-slate-500 dark:hover:bg-emerald-500/10"
                              onClick={() => handleComplete(campaign.id)}
                              disabled={isBusy}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}

                          {campaign.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:text-slate-500 dark:hover:bg-red-500/10"
                              onClick={() => handleReject(campaign.id)}
                              disabled={isBusy}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 dark:bg-slate-800 dark:border-slate-700">
                              <DropdownMenuItem
                                className="rounded-lg text-[13px]"
                                onClick={() => navigate(`/campaigns/${campaign.id}`)}
                              >
                                <Eye className="mr-2 h-3.5 w-3.5" />
                                View Details
                              </DropdownMenuItem>

                              {campaign.status === "active" && (
                                <DropdownMenuItem
                                  className="rounded-lg text-[13px]"
                                  onClick={() => handlePause(campaign.id)}
                                >
                                  <Pause className="mr-2 h-3.5 w-3.5" />
                                  Pause Campaign
                                </DropdownMenuItem>
                              )}

                              {campaign.status === "pending" && (
                                <>
                                  <DropdownMenuItem
                                    className="rounded-lg text-[13px] text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-500/10"
                                    onClick={() => handleApprove(campaign.id)}
                                  >
                                    <CheckCircle className="mr-2 h-3.5 w-3.5" />
                                    Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="rounded-lg text-[13px] text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-500/10"
                                    onClick={() => handleReject(campaign.id)}
                                  >
                                    <XCircle className="mr-2 h-3.5 w-3.5" />
                                    Reject
                                  </DropdownMenuItem>
                                </>
                              )}

                              {(campaign.status === "rejected" || campaign.status === "completed") && (
                                <DropdownMenuItem
                                  className="rounded-lg text-[13px] text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-500/10"
                                  onClick={() => handleApprove(campaign.id)}
                                >
                                  <Play className="mr-2 h-3.5 w-3.5" />
                                  Reactivate
                                </DropdownMenuItem>
                              )}

                              <Separator className="my-1" />
                              <DropdownMenuItem
                                className="rounded-lg text-[13px] text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-500/10"
                                onClick={() => handleDelete(campaign.id)}
                              >
                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                Delete
                              </DropdownMenuItem>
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
        )}
      </div>
    </div>
  );
}
