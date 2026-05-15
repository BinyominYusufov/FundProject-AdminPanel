import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type FundOwnerDonationRow,
} from "~/shared/api/services";
import {
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/shared/ui";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function FundOwnerDonationsPage() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<FundOwnerDonationRow[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.fundOwner.listDonations(page);
      setRows(data.results);
      setCount(data.count);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load donations"));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / 20));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Donations</h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Incoming donations across all your funds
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
          <div className="py-16 text-center text-sm text-gray-400">No donations yet</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">ID</TableHead>
                  <TableHead>Donor</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="tabular-nums text-gray-500">{d.id}</TableCell>
                    <TableCell className="font-medium">{d.donor_username}</TableCell>
                    <TableCell className="text-gray-600 dark:text-slate-300">{d.donor_email}</TableCell>
                    <TableCell>{d.campaign_name}</TableCell>
                    <TableCell className="font-semibold tabular-nums text-emerald-600">
                      ${d.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-gray-500">{formatDate(d.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />
          </>
        )}
      </div>
    </div>
  );
}
