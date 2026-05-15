import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  Upload,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { addFund } from "~/features/fund-owner";
import { useCreateMyFundMutation } from "~/entities/fund-owner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";

interface FormErrors {
  name?: string;
  description?: string;
  targetAmount?: string;
  location?: string;
  document?: string;
}

export default function AddFundPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isProfileComplete, isVerified } = useAppSelector((s) => s.fundOwnerProfile.profile);
  const canCreateFund = isProfileComplete && isVerified;

  const [createFund, { isLoading: isCreating }] = useCreateMyFundMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [location, setLocation] = useState("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!name.trim()) errs.name = "Fund name is required";
    if (!description.trim()) errs.description = "Description is required";
    if (!targetAmount || Number(targetAmount) <= 0) errs.targetAmount = "Target amount must be greater than 0";
    if (!location.trim()) errs.location = "Location is required";
    if (!documentFile) errs.document = "Supporting document is required";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (!canCreateFund) return;

    const errs = validate();
    setErrors(errs);

    if (Object.keys(errs).length > 0) return;
    if (!documentFile) return;

    try {
      await createFund({ name: name.trim() }).unwrap();
      dispatch(addFund({
        name: name.trim(),
        description: description.trim(),
        targetAmount: Number(targetAmount),
        location: location.trim(),
        documentName: documentFile.name,
      }));
      setSubmitted(true);
      setTimeout(() => navigate("/dashboard/my-funds"), 1500);
    } catch (err) {
      const data = (err as { data?: { detail?: string } })?.data;
      setServerError(data?.detail ?? "Failed to create fund. Please try again.");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setDocumentFile(file);
      setErrors((prev) => ({ ...prev, document: undefined }));
    }
  }

  function removeFile() {
    setDocumentFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  if (!canCreateFund) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard/my-funds")}
            className="rounded-xl"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Fund</h1>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10 mb-4">
              <AlertTriangle className="h-8 w-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Fund Creation Locked
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-sm mb-6">
              Complete profile and verify your organization to create funds
            </p>
            <Button
              onClick={() => navigate("/dashboard/settings")}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Go to Settings
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 mb-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Fund Created!</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Redirecting to My Funds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/dashboard/my-funds")}
          className="rounded-xl"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Fund</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">Create a new fundraising campaign</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Fund Details</CardTitle>
            <CardDescription>Provide information about your fund</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Fund Name <span className="text-red-500">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                placeholder="e.g. Emergency Medical Fund"
                className={cn(errors.name && "border-red-300 dark:border-red-500/50 focus:ring-red-500/20")}
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" />{errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: undefined })); }}
                placeholder="Describe the purpose and goals of this fund..."
                rows={4}
                className={cn(
                  "flex w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 dark:focus:border-emerald-500/50 resize-none",
                  errors.description && "border-red-300 dark:border-red-500/50 focus:ring-red-500/20"
                )}
              />
              {errors.description && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" />{errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Target Amount ($) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  value={targetAmount}
                  onChange={(e) => { setTargetAmount(e.target.value); setErrors((p) => ({ ...p, targetAmount: undefined })); }}
                  placeholder="50000"
                  min="1"
                  className={cn(errors.targetAmount && "border-red-300 dark:border-red-500/50 focus:ring-red-500/20")}
                />
                {errors.targetAmount && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" />{errors.targetAmount}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Location <span className="text-red-500">*</span>
                </label>
                <Input
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); setErrors((p) => ({ ...p, location: undefined })); }}
                  placeholder="e.g. Amman, Jordan"
                  className={cn(errors.location && "border-red-300 dark:border-red-500/50 focus:ring-red-500/20")}
                />
                {errors.location && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" />{errors.location}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Supporting Document</CardTitle>
            <CardDescription>
              Upload a document to support your fund application.
              <span className="font-semibold text-red-500 ml-1">Required</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!documentFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 cursor-pointer transition-colors",
                  errors.document
                    ? "border-red-300 dark:border-red-500/50 bg-red-50/50 dark:bg-red-500/5"
                    : "border-gray-300 dark:border-slate-600 hover:border-emerald-400 dark:hover:border-emerald-500/50 bg-gray-50/50 dark:bg-slate-800/50"
                )}
              >
                <Upload className={cn("h-8 w-8 mb-3", errors.document ? "text-red-400" : "text-gray-400 dark:text-slate-500")} />
                <p className={cn("text-sm font-medium", errors.document ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-slate-300")}>
                  Click to upload document
                </p>
                <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                  PDF, DOC, JPG, or PNG up to 10MB
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/10">
                  <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400 truncate">
                    {documentFile.name}
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-500">
                    {(documentFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-500/10 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {errors.document && (
              <p className="mt-2 flex items-center gap-1 text-xs text-red-500">
                <AlertCircle className="h-3 w-3" />{errors.document}
              </p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
          </CardContent>
        </Card>

        {serverError && (
          <p className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="h-4 w-4" />
            {serverError}
          </p>
        )}

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/my-funds")}
            className="rounded-xl"
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isCreating}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white px-8 gap-2"
          >
            {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Fund
          </Button>
        </div>
      </form>
    </div>
  );
}
