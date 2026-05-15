import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button, StatusBadge } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import type { FundRow } from "~/shared/api/services";

export const CATEGORIES = [
  "education",
  "health",
  "environment",
  "community",
  "emergency",
  "animals",
  "other",
] as const;

type Category = (typeof CATEGORIES)[number];

export interface FundFormValues {
  title: string;
  description: string;
  goal_amount: string;
  category: Category;
  country: string;
  city: string;
  address: string;
  status?: "draft" | "paused";
  cover_image: File | null;
  supporting_document: File | null;
}

const DEFAULT_VALUES: FundFormValues = {
  title: "",
  description: "",
  goal_amount: "",
  category: "other",
  country: "",
  city: "",
  address: "",
  cover_image: null,
  supporting_document: null,
};

export function buildFundFormData(values: FundFormValues, opts: { includeStatus?: boolean } = {}): FormData {
  const fd = new FormData();
  fd.append("title", values.title);
  fd.append("name", values.title);
  fd.append("description", values.description);
  if (values.goal_amount) fd.append("goal_amount", values.goal_amount);
  fd.append("category", values.category);
  fd.append("country", values.country);
  fd.append("city", values.city);
  fd.append("address", values.address);
  if (opts.includeStatus && values.status) fd.append("status", values.status);
  if (values.cover_image) fd.append("cover_image", values.cover_image);
  if (values.supporting_document) fd.append("supporting_document", values.supporting_document);
  return fd;
}

export function fromFundRow(fund: FundRow): FundFormValues {
  const allowedStatus: FundFormValues["status"] =
    fund.status === "draft" || fund.status === "paused" ? fund.status : undefined;
  return {
    title: fund.title ?? fund.name ?? "",
    description: fund.description ?? "",
    goal_amount: fund.goal_amount?.toString() ?? "",
    category: (fund.category as Category) ?? "other",
    country: fund.country ?? "",
    city: fund.city ?? "",
    address: fund.address ?? "",
    status: allowedStatus,
    cover_image: null,
    supporting_document: null,
  };
}

interface FundFormProps {
  initialValues?: Partial<FundFormValues>;
  showStatus?: boolean;
  currentStatus?: string;
  rejectionReason?: string | null;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: FundFormValues) => Promise<void> | void;
}

export default function FundForm({
  initialValues,
  showStatus = false,
  currentStatus,
  rejectionReason,
  submitLabel,
  submitting,
  onSubmit,
}: FundFormProps) {
  const [values, setValues] = useState<FundFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  });

  function set<K extends keyof FundFormValues>(key: K, v: FundFormValues[K]) {
    setValues((s) => ({ ...s, [key]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit(values);
  }

  const statusReadOnly =
    showStatus && currentStatus && !["draft", "paused"].includes(currentStatus);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {rejectionReason && (
        <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <p className="font-semibold">Application rejected</p>
          <p className="mt-1 text-[13px]">{rejectionReason}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label>Title</Label>
          <input
            required
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            className={inputClasses}
            placeholder="Help build clean water wells"
          />
        </div>

        <div className="sm:col-span-2">
          <Label>Description</Label>
          <textarea
            required
            rows={4}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            className={cn(inputClasses, "h-auto py-2.5")}
            placeholder="Describe your cause"
          />
        </div>

        <div>
          <Label>Goal amount</Label>
          <input
            required
            type="number"
            min={1}
            value={values.goal_amount}
            onChange={(e) => set("goal_amount", e.target.value)}
            className={inputClasses}
            placeholder="10000"
          />
        </div>

        <div>
          <Label>Category</Label>
          <select
            value={values.category}
            onChange={(e) => set("category", e.target.value as Category)}
            className={inputClasses}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>Country</Label>
          <input
            required
            value={values.country}
            onChange={(e) => set("country", e.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <Label>City</Label>
          <input
            required
            value={values.city}
            onChange={(e) => set("city", e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="sm:col-span-2">
          <Label>Address</Label>
          <input
            value={values.address}
            onChange={(e) => set("address", e.target.value)}
            className={inputClasses}
          />
        </div>

        {showStatus && (
          <div className="sm:col-span-2">
            <Label>Status</Label>
            {statusReadOnly ? (
              <div className="flex items-center gap-2">
                <StatusBadge status={currentStatus!} />
                <span className="text-[12px] text-gray-500">Read-only — set by admin</span>
              </div>
            ) : (
              <select
                value={values.status ?? "draft"}
                onChange={(e) => set("status", e.target.value as "draft" | "paused")}
                className={cn(inputClasses, "w-[200px]")}
              >
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
              </select>
            )}
          </div>
        )}

        <div>
          <Label>Cover image</Label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => set("cover_image", e.target.files?.[0] ?? null)}
            className={fileClasses}
          />
        </div>

        <div>
          <Label>Supporting document</Label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,image/*"
            onChange={(e) => set("supporting_document", e.target.files?.[0] ?? null)}
            className={fileClasses}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

const inputClasses =
  "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

const fileClasses =
  "block w-full text-sm text-gray-700 file:mr-3 file:h-9 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:text-emerald-700 file:font-medium hover:file:bg-emerald-100 dark:file:bg-emerald-500/15 dark:file:text-emerald-300 dark:text-slate-300";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">
      {children}
    </label>
  );
}
