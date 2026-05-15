import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import FundForm, { buildFundFormData, type FundFormValues } from "./FundForm";
import apiService, { apiErrorMessage } from "~/shared/api/services";
import { toast } from "~/shared/ui";
import { useAppSelector } from "~/store/hooks";

export default function NewFundPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { isProfileComplete, loaded: sessionLoaded } = useAppSelector(
    (s) => s.fundOwnerSession
  );

  if (sessionLoaded && !isProfileComplete) {
    toast.error("Complete your organization profile before creating a fund.");
    return <Navigate to="/fund-owner/profile" replace />;
  }

  async function handleSubmit(values: FundFormValues) {
    setSubmitting(true);
    try {
      const fd = buildFundFormData(values);
      const created = await apiService.fundOwner.createFund(fd);
      toast.success("Fund created");
      navigate(`/fund-owner/funds/${created.id}`, { replace: true });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to create fund"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/fund-owner/funds"
          className="inline-flex items-center gap-1 text-[13px] text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to funds
        </Link>
        <h1 className="mt-2 text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
          Create a new fund
        </h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Funds start as drafts and need admin approval before going live.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        <FundForm
          submitLabel="Create fund"
          submitting={submitting}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
