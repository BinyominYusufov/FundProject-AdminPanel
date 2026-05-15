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
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { updateProfile, uploadVerificationDocument, approveVerification } from "~/features/fund-owner";
import {
  useGetFundOwnerProfileQuery,
  useUpdateFundOwnerProfileMutation,
} from "~/entities/fund-owner";
// Added Dialog components to the imports
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, 
  Badge, Button, Input,
} from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/dialog";

export default function FundOwnerSettingsPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.fundOwnerProfile.profile);
  const verification = useAppSelector((s) => s.fundOwnerProfile.verification);

  const { data: serverProfile } = useGetFundOwnerProfileQuery();
  const [saveProfileApi, { isLoading: isSaving }] = useUpdateFundOwnerProfileMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  
  // Modal State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const [form, setForm] = useState({
    organizationName: profile.organizationName,
    phoneNumber: profile.phoneNumber,
    about: profile.about,
    city: profile.city,
    country: profile.country,
    street: profile.street,
    building: profile.building,
  });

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

  // 1. Initial trigger: Open the modal instead of saving immediately
  function handleOpenConfirmModal(e: React.FormEvent) {
    e.preventDefault();
    setIsConfirmModalOpen(true);
  }

  // 2. Final action: Executed when user clicks "Confirm" in the modal
  async function handleConfirmSave() {
    setIsConfirmModalOpen(false);
    setServerError(null);
    try {
      if (form.organizationName.trim()) {
        await saveProfileApi({ name: form.organizationName.trim() }).unwrap();
      }
      dispatch(updateProfile({ ...form, logoUrl: logoPreview || profile.logoUrl }));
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

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      {/* Agreement Confirmation Modal */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center mb-4">
              <AlertCircle className="h-6 w-6 text-emerald-600" />
            </div>
            <DialogTitle className="text-xl font-bold">Save Changes?</DialogTitle>
            <DialogDescription className="pt-2">
              By confirming, you agree that the information provided is accurate and represents your organization. Some changes may require re-verification.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsConfirmModalOpen(false)}
              className="rounded-xl flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmSave}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex-1"
            >
              Confirm & Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Settings
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Configure your organization’s identity and credentials.
          </p>
        </div>
        <div className="flex items-center gap-3">
            {profile.isProfileComplete && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium border border-emerald-100 dark:border-emerald-500/20">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Profile Complete
                </div>
            )}
        </div>
      </div>

      <form onSubmit={handleOpenConfirmModal} className="space-y-8">
        {/* Organization Profile Card */}
        <Card className="overflow-hidden border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900/50 backdrop-blur-sm">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-800/30 pb-8">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/20">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Organization Details</CardTitle>
                <CardDescription>Visual identity and basic information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8 space-y-8">
            {/* Logo Upload Section */}
            <div className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800">
              <div className="relative group">
                <div className={cn(
                  "h-24 w-24 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl transition-transform duration-300 group-hover:scale-105",
                  !logoPreview && "bg-slate-200 dark:bg-slate-700 flex items-center justify-center"
                )}>
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlus className="h-8 w-8 text-slate-400" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-2 rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                </button>
              </div>
              <div className="text-center sm:text-left space-y-1">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Organization Logo</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  We recommend a square image of at least 400x400px.<br/>
                  Supports PNG, JPG or SVG.
                </p>
                <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Organization Name</label>
                <Input
                  className="rounded-xl border-slate-200 focus:ring-emerald-500/10"
                  value={form.organizationName}
                  onChange={(e) => handleChange("organizationName", e.target.value)}
                  placeholder="e.g. Acme Philanthropy"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
                <Input
                  className="rounded-xl border-slate-200 focus:ring-emerald-500/10"
                  value={form.phoneNumber}
                  onChange={(e) => handleChange("phoneNumber", e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">About the Organization</label>
              <textarea
                value={form.about}
                onChange={(e) => handleChange("about", e.target.value)}
                placeholder="Briefly describe your mission..."
                rows={4}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-4 py-3 text-sm focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 transition-all outline-none resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Location Card */}
        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900/50 overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-800/30">
            <div className="flex items-center gap-3">
               <div className="p-2.5 rounded-xl bg-slate-900 dark:bg-emerald-500 shadow-lg shadow-slate-900/20 dark:shadow-emerald-500/20">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Headquarters</CardTitle>
                <CardDescription>Physical presence and contact region</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
             <Input label="City" value={form.city} onChange={(e) => handleChange("city", e.target.value)} />
             <Input label="Country" value={form.country} onChange={(e) => handleChange("country", e.target.value)} />
             <Input label="Street Address" value={form.street} onChange={(e) => handleChange("street", e.target.value)} />
             <Input label="Building/Suite" value={form.building} onChange={(e) => handleChange("building", e.target.value)} />
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-4">
          {serverError && (
            <p className="text-sm font-medium text-red-500 animate-bounce">{serverError}</p>
          )}
          <div className="flex-1" />
          <Button
            type="submit"
            disabled={isSaving}
            className={cn(
                "h-12 px-8 rounded-2xl text-white font-bold transition-all duration-300 shadow-lg",
                saved ? "bg-emerald-600 scale-95" : "bg-emerald-500 hover:bg-emerald-600 hover:shadow-emerald-500/25"
            )}
          >
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : saved ? <CheckCircle2 className="h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
            {saved ? "Changes Saved" : "Update Profile"}
          </Button>
        </div>
      </form>

      {/* Verification Card */}
      <Card className="border-2 border-emerald-100 dark:border-emerald-500/10 shadow-none bg-emerald-50/30 dark:bg-emerald-500/5">
        <CardHeader>
            <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
                <CardTitle>Trust & Verification</CardTitle>
            </div>
        </CardHeader>
        <CardContent>
          {verification.status === "NONE" ? (
            <div
              onClick={() => docInputRef.current?.click()}
              className="group flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-emerald-200 dark:border-emerald-500/20 bg-white/50 dark:bg-slate-900/50 p-10 cursor-pointer hover:bg-white dark:hover:bg-slate-900 transition-all duration-300"
            >
              <div className="p-4 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                <Upload className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-white">Verify your organization</p>
              <p className="mt-2 text-sm text-slate-500 text-center max-w-xs leading-relaxed">
                Upload business registration or tax documents to unlock all features.
              </p>
            </div>
          ) : (
            <div className={cn(
                "flex items-center gap-5 p-6 rounded-3xl border shadow-sm transition-all",
                verification.status === "PENDING" ? "bg-white border-amber-100" : "bg-white border-emerald-100"
            )}>
              <div className={cn(
                "h-14 w-14 flex items-center justify-center rounded-2xl shadow-inner",
                verification.status === "PENDING" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
              )}>
                {verification.status === "PENDING" ? <Clock className="h-7 w-7" /> : <CheckCircle2 className="h-7 w-7" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-900">{verification.status === "PENDING" ? "Pending Review" : "Verified"}</span>
                    <Badge className={verification.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}>
                        {verification.status}
                    </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1 text-slate-500">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm font-medium">{verification.fileName}</span>
                </div>
              </div>
              {verification.status === "PENDING" && (
                <Button variant="ghost" onClick={() => dispatch(approveVerification())} className="text-emerald-600 hover:bg-emerald-50">
                    Simulate Approval
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          )}
          <input ref={docInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleDocUpload} className="hidden" />
        </CardContent>
      </Card>
    </div>
  );
}