import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User, Bell, Shield, CreditCard, Globe, Palette,
  ChevronRight, Save, Mail, Phone, MapPin, Sun, Moon,
  Lock, KeyRound, Loader2,
} from "lucide-react";
import { Button, Separator, toast } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch, useAppSelector } from "~/store/hooks";
import { toggleTheme } from "~/features/theme";
import apiService, { apiErrorMessage } from "~/shared/api/services";

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const settingsCards = [
  { id: "profile", label: "Profile Settings", icon: User, iconBg: "bg-emerald-50 dark:bg-emerald-500/10", iconColor: "text-emerald-500" },
  { id: "notifications", label: "Notifications", icon: Bell, iconBg: "bg-blue-50 dark:bg-blue-500/10", iconColor: "text-blue-500" },
  { id: "security", label: "Security", icon: Shield, iconBg: "bg-red-50 dark:bg-red-500/10", iconColor: "text-red-500" },
  { id: "billing", label: "Billing", icon: CreditCard, iconBg: "bg-emerald-50 dark:bg-emerald-500/10", iconColor: "text-emerald-500" },
  { id: "language", label: "Language & Region", icon: Globe, iconBg: "bg-blue-50 dark:bg-blue-500/10", iconColor: "text-blue-500" },
  { id: "appearance", label: "Appearance", icon: Palette, iconBg: "bg-pink-50 dark:bg-pink-500/10", iconColor: "text-pink-500" },
];

const notificationItems = [
  { key: "emailNotifications", label: "Email Notifications", desc: "Receive updates via email", defaultOn: true },
  { key: "pushNotifications", label: "Push Notifications", desc: "Get browser push notifications", defaultOn: true },
  { key: "campaignUpdates", label: "Campaign Updates", desc: "Notifications about campaign progress", defaultOn: true },
  { key: "donationAlerts", label: "Donation Alerts", desc: "Real-time alerts for new donations", defaultOn: true },
  { key: "weeklyReports", label: "Weekly Reports", desc: "Summary reports every week", defaultOn: false },
];

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((state) => state.theme.mode) === "dark";

  const [notifications, setNotifications] = useState<Record<string, boolean>>(
    Object.fromEntries(notificationItems.map((n) => [n.key, n.defaultOn]))
  );

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    setSavingPassword(true);
    try {
      await apiService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      toast.success("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(apiErrorMessage(err, "Failed to change password"));
    } finally {
      setSavingPassword(false);
    }
  }

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "Admin User",
      email: "admin@payvast.org",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      bio: "Managing donations and campaigns to make a positive impact in communities worldwide.",
    },
  });

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleNotification(key: string) {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Settings</h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">Manage your account preferences and configurations</p>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {settingsCards.map((card) => (
          <button
            key={card.id}
            onClick={() => scrollTo(card.id)}
            className="flex items-center justify-between rounded-2xl border border-gray-200/60 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-md hover:border-gray-300/60 dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] dark:hover:border-slate-600 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", card.iconBg)}>
                <card.icon className={cn("h-5 w-5", card.iconColor)} />
              </div>
              <span className="text-[14px] font-semibold text-gray-900 dark:text-white">{card.label}</span>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-300 dark:text-slate-600" />
          </button>
        ))}
      </div>

      {/* Profile Information */}
      <section id="profile" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <User className="h-5 w-5 text-emerald-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Profile Information</h2>
          </div>

          <form onSubmit={profileForm.handleSubmit(() => {})} className="p-5 pt-5 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Full Name</label>
                <input
                  {...profileForm.register("fullName")}
                  className="flex h-10 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {profileForm.formState.errors.fullName && (
                  <p className="text-[12px] text-red-500">{profileForm.formState.errors.fullName.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                  <input
                    type="email"
                    {...profileForm.register("email")}
                    className="flex h-10 w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-9 pr-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                  <input
                    {...profileForm.register("phone")}
                    className="flex h-10 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                  <input
                    {...profileForm.register("location")}
                    className="flex h-10 w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-9 pr-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Bio</label>
              <textarea
                {...profileForm.register("bio")}
                rows={3}
                className="flex w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" className="rounded-xl text-[13px] font-semibold h-10 px-5 gap-2">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Notification Preferences */}
      <section id="notifications" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
              <Bell className="h-5 w-5 text-blue-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Notification Preferences</h2>
          </div>

          <div className="p-5 pt-4">
            {notificationItems.map((item, idx) => (
              <div key={item.key}>
                {idx > 0 && <Separator className="my-0" />}
                <div className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-[14px] font-semibold text-gray-900 dark:text-white">{item.label}</p>
                    <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    onClick={() => toggleNotification(item.key)}
                    className={cn(
                      "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                      notifications[item.key] ? "bg-emerald-500" : "bg-gray-200 dark:bg-slate-600"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                        notifications[item.key] ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section id="appearance" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 dark:bg-pink-500/10">
              <Palette className="h-5 w-5 text-pink-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Appearance</h2>
          </div>

          <div className="p-5 pt-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-[14px]">
                  <Sun className="h-4 w-4 text-amber-500" />
                  <span className={cn("font-medium", !darkMode ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-slate-500")}>
                    Light Mode
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[14px]">
                  <Moon className="h-4 w-4 text-blue-400" />
                  <span className={cn("font-medium", darkMode ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-slate-500")}>
                    Dark Mode
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                onClick={() => dispatch(toggleTheme())}
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                  darkMode ? "bg-amber-400" : "bg-gray-200 dark:bg-slate-600"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform",
                    darkMode ? "translate-x-6" : "translate-x-1"
                  )}
                >
                  {darkMode ? (
                    <Moon className="h-3 w-3 text-amber-500" />
                  ) : (
                    <Sun className="h-3 w-3 text-gray-400 dark:text-slate-500" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-500/10">
              <Shield className="h-5 w-5 text-red-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Security</h2>
          </div>

          <div className="p-5 pt-4 space-y-0">
            <div className="py-4">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                <div>
                  <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Change Password</p>
                  <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Update your account password</p>
                </div>
              </div>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Current Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="flex h-10 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="flex h-10 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="flex h-10 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>
                {passwordError && (
                  <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {passwordError}
                  </div>
                )}
                <div className="flex justify-end">
                  <Button type="submit" disabled={savingPassword} className="rounded-xl text-[13px] font-semibold h-10 px-5 gap-2">
                    {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    Update Password
                  </Button>
                </div>
              </form>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                <div>
                  <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Two-Factor Authentication</p>
                  <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Add an extra layer of security</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Enable
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                <div>
                  <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Active Sessions</p>
                  <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Manage your active sessions</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                View
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Billing */}
      <section id="billing" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <CreditCard className="h-5 w-5 text-emerald-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Billing</h2>
          </div>

          <div className="p-5 pt-4">
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Current Plan</p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Pro Plan — $29/month</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Manage
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Payment Method</p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Visa ending in 4242</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Update
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Language & Region */}
      <section id="language" className="scroll-mt-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3 p-5 pb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
              <Globe className="h-5 w-5 text-blue-500" />
            </div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Language &amp; Region</h2>
          </div>

          <div className="p-5 pt-4">
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Language</p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">English (US)</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Change
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Timezone</p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">Pacific Time (UTC-8)</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Change
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-semibold text-gray-900 dark:text-white">Currency</p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">USD ($)</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg border-gray-200 dark:border-slate-600 text-[12px] h-8 px-3">
                Change
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
