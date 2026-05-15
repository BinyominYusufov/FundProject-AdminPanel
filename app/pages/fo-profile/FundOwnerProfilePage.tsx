import { useEffect, useState } from "react";
import {
  Loader2,
  User as UserIcon,
  Building2,
  Lock,
  ShieldCheck,
  Clock,
  Save,
} from "lucide-react";
import apiService, {
  apiErrorMessage,
  type FundOwnerProfile,
  type MeUser,
} from "~/shared/api/services";
import { Avatar, AvatarFallback, Button, Skeleton, toast } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { useAppDispatch } from "~/store/hooks";
import { markProfileComplete } from "~/features/fund-owner";

function initialsOf(name?: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
}

function memberSince(iso?: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

const inputClasses =
  "flex h-10 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-[13px] transition-all placeholder:text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:border-emerald-300 dark:focus:border-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20";

function SectionCard({
  icon,
  iconBg,
  iconColor,
  title,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
      <div className="flex items-center gap-3 p-5 pb-0">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", iconBg)}>
          <span className={iconColor}>{icon}</span>
        </div>
        <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">{title}</h2>
      </div>
      <div className="p-5 pt-5">{children}</div>
    </section>
  );
}

export default function FundOwnerProfilePage() {
  const dispatch = useAppDispatch();
  const [profile, setProfile] = useState<FundOwnerProfile | null>(null);
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Org name
  const [orgName, setOrgName] = useState("");
  const [savingOrg, setSavingOrg] = useState(false);

  // Account
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  // Password
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, meRes] = await Promise.allSettled([
          apiService.fundOwner.getProfile(),
          apiService.users.getMe(),
        ]);
        if (cancelled) return;
        if (profileRes.status === "fulfilled" && profileRes.value) {
          setProfile(profileRes.value);
          setOrgName(profileRes.value.name ?? "");
        }
        if (meRes.status === "fulfilled") {
          setMe(meRes.value);
          setUsername(meRes.value.username ?? "");
          setEmail(meRes.value.email ?? "");
        }
        const failed = [profileRes, meRes].find((r) => r.status === "rejected");
        if (failed && failed.status === "rejected") {
          setError(apiErrorMessage(failed.reason, "Failed to load profile"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveOrg(e: React.FormEvent) {
    e.preventDefault();
    if (!orgName.trim()) {
      toast.error("Organization name is required");
      return;
    }
    setSavingOrg(true);
    try {
      const updated = await apiService.fundOwner.updateProfile({ name: orgName.trim() });
      setProfile((prev) => ({ ...(prev ?? {}), ...updated } as FundOwnerProfile));
      dispatch(markProfileComplete({ name: updated.name ?? orgName.trim(), verified: updated.verified }));
      toast.success("Profile updated");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update profile"));
    } finally {
      setSavingOrg(false);
    }
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }
    setSavingAccount(true);
    try {
      const payload: { username?: string; email?: string | null } = {
        username: username.trim(),
      };
      payload.email = email.trim() ? email.trim() : null;
      const updated = await apiService.users.updateMe(payload);
      setMe((prev) => ({ ...(prev ?? {}), ...updated } as MeUser));
      toast.success("Account updated");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update account"));
    } finally {
      setSavingAccount(false);
    }
  }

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

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  const displayName = profile?.name ?? me?.name ?? "—";
  const verified = !!profile?.verified;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Profile</h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Manage your organization and account settings
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        <div className="flex flex-wrap items-center gap-5 p-5">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-emerald-500 text-white text-[18px] font-semibold">
              {initialsOf(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[22px] font-bold leading-tight text-gray-900 dark:text-white">{displayName}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  verified
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                )}
              >
                {verified ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified
                  </>
                ) : (
                  <>
                    <Clock className="h-3.5 w-3.5" /> Pending Verification
                  </>
                )}
              </span>
              {memberSince(profile?.created_at) && (
                <span className="text-[12px] text-gray-500 dark:text-slate-400">
                  Member since {memberSince(profile?.created_at)}
                </span>
              )}
              {profile?.id != null && (
                <span className="text-[12px] text-gray-400 dark:text-slate-500">
                  Organization ID: {profile.id}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <SectionCard
        icon={<Building2 className="h-5 w-5" />}
        iconBg="bg-emerald-50 dark:bg-emerald-500/10"
        iconColor="text-emerald-500"
        title="Edit Profile"
      >
        <form onSubmit={handleSaveOrg} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">
              Organization Name
            </label>
            <input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              required
              className={inputClasses}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={savingOrg} className="rounded-xl text-[13px] font-semibold h-10 px-5 gap-2">
              {savingOrg ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard
        icon={<UserIcon className="h-5 w-5" />}
        iconBg="bg-blue-50 dark:bg-blue-500/10"
        iconColor="text-blue-500"
        title="Account Settings"
      >
        <form onSubmit={handleSaveAccount} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClasses}
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingAccount}
              className="rounded-xl text-[13px] font-semibold h-10 px-5 gap-2"
            >
              {savingAccount ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard
        icon={<Lock className="h-5 w-5" />}
        iconBg="bg-red-50 dark:bg-red-500/10"
        iconColor="text-red-500"
        title="Change Password"
      >
        <form onSubmit={handleChangePassword} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">
              Current Password
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={inputClasses}
            />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-gray-700 dark:text-slate-300">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClasses}
              />
            </div>
          </div>
          {passwordError && (
            <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {passwordError}
            </div>
          )}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingPassword}
              className="rounded-xl text-[13px] font-semibold h-10 px-5 gap-2"
            >
              {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Update Password
            </Button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
