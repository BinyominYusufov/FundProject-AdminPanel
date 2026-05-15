import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import FundForm, {
  buildFundFormData,
  fromFundRow,
  type FundFormValues,
} from "./FundForm";
import apiService, {
  apiErrorMessage,
  type FundRow,
} from "~/shared/api/services";
import { toast } from "~/shared/ui";

export default function EditFundPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fund, setFund] = useState<FundRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await apiService.fundOwner.getFund(id!);
        if (!cancelled) {
          setFund(data);
          if (!data) setError("Fund not found");
        }
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, "Failed to load fund"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(values: FundFormValues) {
    if (!id) return;
    setSubmitting(true);
    try {
      const includeStatus =
        !!fund?.status && ["draft", "paused"].includes(fund.status);
      const fd = buildFundFormData(values, { includeStatus });
      await apiService.fundOwner.updateFund(id, fd);
      toast.success("Fund updated");
      navigate(`/fund-owner/funds/${id}`, { replace: true });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update fund"));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !fund) {
    return (
      <div className="space-y-4">
        <Link to="/fund-owner/funds" className="text-sm text-emerald-600 hover:underline">
          ← Back to funds
        </Link>
        <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error ?? "Fund not available"}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          to={`/fund-owner/funds/${id}`}
          className="inline-flex items-center gap-1 text-[13px] text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
        <h1 className="mt-2 text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
          Edit fund
        </h1>
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        <FundForm
          initialValues={fromFundRow(fund)}
          showStatus
          currentStatus={fund.status}
          rejectionReason={fund.status === "rejected" ? fund.rejection_reason ?? null : null}
          submitLabel="Save changes"
          submitting={submitting}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
