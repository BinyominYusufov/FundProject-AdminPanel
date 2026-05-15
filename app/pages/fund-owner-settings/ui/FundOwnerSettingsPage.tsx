import { useState, useRef, useEffect } from "react";
import {
  Save,
  Upload,
  CheckCircle2,
  Clock,
  ImagePlus,
  ShieldCheck,
  FileText,
  Building2,
  MapPin,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { updateProfile, uploadVerificationDocument, approveVerification } from "~/features/fund-owner";
import {
  useGetFundOwnerProfileQuery,
  useUpdateFundOwnerProfileMutation,
} from "~/entities/fund-owner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Button, Input } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";

export default function FundOwnerSettingsPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.fundOwnerProfile.profile);
  const verification = useAppSelector((s) => s.fundOwnerProfile.verification);

  const { data: serverProfile } = useGetFundOwnerProfileQuery();
  const [saveProfileApi, { isLoading: isSaving }] = useUpdateFundOwnerProfileMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const [form, setForm] = useState({
    organizationName: profile.organizationName,
    phoneNumber: profile.phoneNumber,
    about: profile.about,
    city: profile.city,
    country: profile.country,
    street: profile.street,
    building: profile.building,
  });

  // Hydrate organization name from API once on load. The remaining fields are not
  // exposed by the backend yet and stay in local state.
  useEffect(() => {
    if (serverProfile?.name && !form.organizationName) {
      setForm((prev) => ({ ...prev, organizationName: serverProfile.name }));
      dispatch(updateProfile({ organizationName: serverProfile.name }));
    }
    if (serverProfile?.verified) {
      dispatch(approveVerification());
    }
  }, [serverProfile, dispatch]);

  const [logoPreview, setLogoPreview] = useState(profile.logoUrl);
  const [saved, setSaved] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
      dispatch(updateProfile({ logoUrl: url }));
      setSaved(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    try {
      if (form.organizationName.trim()) {
        await saveProfileApi({ name: form.organizationName.trim() }).unwrap();
      }
      dispatch(updateProfile({
        ...form,
        logoUrl: logoPreview || profile.logoUrl,
      }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      const data = (err as { data?: { detail?: string } })?.data;
      setServerError(data?.detail ?? "Failed to save profile.");
    }
  }

  function handleDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      dispatch(uploadVerificationDocument({ fileUrl: url, fileName: file.name }));
    }
  }

  function handleSimulateApproval() {
    dispatch(approveVerification());
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          Manage your organization profile and verification
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <CardTitle>Organization Profile</CardTitle>
            </div>
            <CardDescription>
              Fill in all fields to complete your profile.
              {profile.isProfileComplete && (
                <Badge variant="success" className="ml-2">Complete</Badge>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Organization Logo
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className={cn(
                    "flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed transition-colors",
                    logoPreview
                      ? "border-emerald-300 dark:border-emerald-500/50"
                      : "border-gray-300 dark:border-slate-600 hover:border-emerald-400 dark:hover:border-emerald-500/50"
                  )}
                >
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="h-full w-full rounded-2xl object-cover" />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-gray-400 dark:text-slate-500" />
                  )}
                </button>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => logoInputRef.current?.click()}
                    className="rounded-lg"
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Upload Logo
                  </Button>
                  <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">PNG, JPG up to 2MB</p>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Organization Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.organizationName}
                  onChange={(e) => handleChange("organizationName", e.target.value)}
                  placeholder="Your organization name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.phoneNumber}
                  onChange={(e) => handleChange("phoneNumber", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                About <span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.about}
                onChange={(e) => handleChange("about", e.target.value)}
                placeholder="Tell us about your organization..."
                rows={3}
                className="flex w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 dark:focus:border-emerald-500/50 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <CardTitle>Location</CardTitle>
            </div>
            <CardDescription>Your organization&apos;s physical address</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  City <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="New York"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Country <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.country}
                  onChange={(e) => handleChange("country", e.target.value)}
                  placeholder="United States"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Street <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.street}
                  onChange={(e) => handleChange("street", e.target.value)}
                  placeholder="123 Main Street"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                  Building <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.building}
                  onChange={(e) => handleChange("building", e.target.value)}
                  placeholder="Suite 400"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {serverError && (
          <p className="text-right text-sm text-red-600 dark:text-red-400">{serverError}</p>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white px-6 gap-1.5"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saved ? "Saved!" : "Save Profile"}
          </Button>
        </div>
      </form>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <CardTitle>Organization Verification</CardTitle>
          </div>
          <CardDescription>
            Upload a document to verify your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {verification.status === "NONE" && (
            <div
              onClick={() => docInputRef.current?.click()}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 dark:border-slate-600 hover:border-emerald-400 dark:hover:border-emerald-500/50 bg-gray-50/50 dark:bg-slate-800/50 p-8 cursor-pointer transition-colors"
            >
              <Upload className="h-8 w-8 text-gray-400 dark:text-slate-500 mb-3" />
              <p className="text-sm font-medium text-gray-600 dark:text-slate-300">
                Click to upload verification document
              </p>
              <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                PDF, JPG, or PNG up to 10MB
              </p>
            </div>
          )}

          {verification.status === "PENDING" && (
            <div className="flex items-center gap-4 rounded-2xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-500/10">
                <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
                    Verification Pending
                  </p>
                  <Badge variant="warning">PENDING</Badge>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-amber-500" />
                  <p className="text-xs text-amber-600 dark:text-amber-500 truncate">
                    {verification.fileName}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleSimulateApproval}
                size="sm"
                className="shrink-0 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                Approve (simulate admin)
              </Button>
            </div>
          )}

          {verification.status === "APPROVED" && (
            <div className="flex items-center gap-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/10">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                    Organization Verified
                  </p>
                  <Badge variant="success">APPROVED</Badge>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-emerald-500" />
                  <p className="text-xs text-emerald-600 dark:text-emerald-500 truncate">
                    {verification.fileName}
                  </p>
                </div>
              </div>
            </div>
          )}

          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleDocUpload}
            className="hidden"
          />
        </CardContent>
      </Card>
    </div>
  );
}
