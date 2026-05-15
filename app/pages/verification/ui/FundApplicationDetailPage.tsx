import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Badge, Button, confirmDialog, toast } from "~/shared/ui";
import {
  useGetFundApplicationByIdQuery,
  useApproveFundApplicationMutation,
  useRejectFundApplicationMutation,
  type FundApplication,
} from "~/entities/fund-application";

const statusVariant: Record<FundApplication["status"], "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

const statusLabel: Record<FundApplication["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function InfoCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200/60 bg-gray-50/50 p-5 space-y-4 dark:border-slate-700/50 dark:bg-slate-800/50">
      {children}
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] text-gray-400 dark:text-slate-500">{label}</p>
      <p className="mt-0.5 text-[14px] text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}

type ActionMessage = {
  type: "approved" | "rejected";
} | null;

export default function FundApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: application, isLoading, isError } = useGetFundApplicationByIdQuery(id!);
  const [approve, { isLoading: isApproving }] = useApproveFundApplicationMutation();
  const [reject, { isLoading: isRejecting }] = useRejectFundApplicationMutation();
  const [actionMessage, setActionMessage] = useState<ActionMessage>(null);

  const isBusy = isApproving || isRejecting;

  async function handleApprove() {
    if (!id) return;
    try {
      await approve(id).unwrap();
      toast.success("Application approved");
      setActionMessage({ type: "approved" });
    } catch {
      toast.error("Failed to approve application");
    }
  }

  async function handleReject() {
    if (!id) return;
    const ok = await confirmDialog({
      title: "Reject application?",
      description: "The applicant will be notified of the rejection.",
      confirmLabel: "Reject",
      variant: "destructive",
    });
    if (!ok) return;
    try {
      await reject(id).unwrap();
      toast.success("Application rejected");
      setActionMessage({ type: "rejected" });
    } catch {
      toast.error("Failed to reject application");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400 dark:text-slate-500" />
      </div>
    );
  }

  if (isError || !application) {
    return (
      <div className="space-y-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to applications
        </Link>
        <div className="rounded-2xl border border-red-200/60 bg-red-50 p-12 text-center text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          Application not found
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </Link>

      <div className="rounded-2xl border border-gray-200/60 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[20px] font-bold tracking-tight text-gray-900 dark:text-white">
            Application Details
          </h1>
          <Badge variant={statusVariant[application.status]} className="text-[12px] px-3 py-1">
            {statusLabel[application.status]}
          </Badge>
        </div>

        <div className="space-y-6">
          <section>
            <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white mb-3">
              Applicant Info
            </h2>
            <InfoCard>
              <InfoField label="Name" value={application.applicantName} />
              <InfoField label="Email" value={application.email} />
              <InfoField label="Phone Number" value={application.phoneNumber} />
            </InfoCard>
          </section>

          <section>
            <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white mb-3">
              Fund Info
            </h2>
            <InfoCard>
              <InfoField label="Fund Name" value={application.fundName} />
              <div>
                <p className="text-[12px] text-gray-400 dark:text-slate-500">
                  Message / Description
                </p>
                <p className="mt-0.5 text-[14px] leading-relaxed text-gray-700 dark:text-slate-300">
                  {application.message}
                </p>
              </div>
            </InfoCard>
          </section>

          <section>
            <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white mb-3">
              Metadata
            </h2>
            <InfoCard>
              <InfoField label="Submission Date" value={formatDate(application.submissionDate)} />
              <InfoField label="Status" value={statusLabel[application.status]} />
            </InfoCard>
          </section>

          {application.status === "pending" && !actionMessage && (
            <div className="flex gap-4 pt-2">
              <Button
                className="flex-1 h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-[14px]"
                onClick={handleApprove}
                disabled={isBusy}
              >
                {isApproving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Approve
              </Button>
              <Button
                className="flex-1 h-11 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-medium text-[14px] dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-400"
                variant="ghost"
                onClick={handleReject}
                disabled={isBusy}
              >
                {isRejecting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Reject
              </Button>
            </div>
          )}

          {actionMessage && (
            <div
              className={
                actionMessage.type === "approved"
                  ? "flex items-start gap-3 rounded-xl border border-emerald-200/60 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10"
                  : "flex items-start gap-3 rounded-xl border border-red-200/60 bg-red-50 p-4 dark:border-red-500/20 dark:bg-red-500/10"
              }
            >
              {actionMessage.type === "approved" ? (
                <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
              )}
              <div>
                <p
                  className={
                    actionMessage.type === "approved"
                      ? "text-[14px] font-semibold text-emerald-800 dark:text-emerald-300"
                      : "text-[14px] font-semibold text-red-800 dark:text-red-300"
                  }
                >
                  {actionMessage.type === "approved"
                    ? "Application Approved"
                    : "Application Rejected"}
                </p>
                <p
                  className={
                    actionMessage.type === "approved"
                      ? "mt-1 text-[13px] text-emerald-700 dark:text-emerald-400"
                      : "mt-1 text-[13px] text-red-700 dark:text-red-400"
                  }
                >
                  {actionMessage.type === "approved"
                    ? "The confirmation code and password have been sent to the applicant's email address."
                    : "A rejection notice with the reason code has been sent to the applicant's email address."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
