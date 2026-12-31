
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  UserRound,
  ShieldCheck,
  Bell,
  SlidersHorizontal,
  Database,
  ChevronRight,
  ArrowLeft,
  Save,
  Mail,
  User,
  LoaderCircle,
  Eye,
  EyeOff,
  LockKeyhole,
  KeyRound,
  ShieldAlert,
  Moon,
  Sun,
  Monitor,
  LayoutGrid,
  Download,
  Trash2,
  FileJson,
  RefreshCw,
  Activity,
  AlertTriangle,
  FileCheck,
  Info
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import {
  usePreferences
} from "../context/PreferencesContext";
import api from "../services/api";

// NAVIGATION

const navigation = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    path: "/dashboard"
  },
  {
    label: "My Projects",
    icon: FolderKanban,
    path: "/projects"
  },
  {
    label: "New Analysis",
    icon: Sparkles,
    path: "/analysis/new"
  }
];

// SETTINGS SECTIONS

const settingsSections = [
  {
    id: "profile",
    title: "Profile Settings",
    description: "Manage your personal information and profile.",
    icon: UserRound,
    color: "text-violet-400",
    bg: "bg-violet-500/10"
  },
  {
    id: "security",
    title: "Account & Security",
    description: "Manage your password and account security.",
    icon: ShieldCheck,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10"
  },
  {
    id: "preferences",
    title: "Preferences",
    description: "Customize your workspace experience.",
    icon: SlidersHorizontal,
    color: "text-blue-400",
    bg: "bg-blue-500/10"
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Control alerts and project notifications.",
    icon: Bell,
    color: "text-amber-400",
    bg: "bg-amber-500/10"
  },
  {
    id: "privacy",
    title: "Data & Privacy",
    description: "Manage your data and privacy settings.",
    icon: Database,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10"
  }
];

// DEFAULT NOTIFICATIONS

const defaultNotifications = {
  projectUpdates: true,
  analysisComplete: true,
  riskAlerts: true,
  conflictAlerts: true,
  securityAlerts: true,
  productUpdates: false
};

// STORAGE HELPERS

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);

    return stored
      ? { ...fallback, ...JSON.parse(stored) }
      : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// REUSABLE SETTING ROW

function SettingRow({
  icon: Icon,
  title,
  description,
  children
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-white/5 p-2.5 text-slate-400">
          <Icon size={19} />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-200">
            {title}
          </h4>

          <p className="mt-1 max-w-md text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <div className="sm:shrink-0">
        {children}
      </div>
    </div>
  );
}

// REUSABLE TOGGLE

function Toggle({
  checked,
  onChange,
  label
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
        checked ? "bg-violet-600" : "bg-slate-700"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

// PROFILE SETTINGS

function ProfileSettings({
  user,
  updateProfile
}) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (
      trimmedName.length < 2 ||
      trimmedName.length > 60
    ) {
      toast.error("Name must contain 2 to 60 characters.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile({
        name: trimmedName,
        email: trimmedEmail
      });

      setName(response.user.name);
      setEmail(response.user.email);

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    name.trim() !== (user?.name || "") ||
    email.trim().toLowerCase() !==
      (user?.email || "").toLowerCase();

  return (
    <div>
      <div className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-3xl font-bold">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div>
          <h3 className="text-lg font-bold">
            {user?.name || "Your Profile"}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            {user?.email || ""}
          </p>

          <p className="mt-2 text-xs text-violet-300">
            Account profile
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-6"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Full name
          </label>

          <div className="relative">
            <User
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              minLength={2}
              maxLength={60}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080B16] py-3.5 pl-12 pr-4 text-sm text-white outline-none focus:border-violet-500"
              placeholder="Enter your full name"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              maxLength={120}
              className="w-full rounded-xl border border-white/10 bg-[#080B16] py-3.5 pl-12 pr-4 text-sm text-white outline-none focus:border-violet-500"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div className="rounded-xl border border-violet-500/15 bg-violet-500/5 p-4">
          <div className="flex gap-3">
            <ShieldCheck
              size={20}
              className="shrink-0 text-violet-400"
            />

            <div>
              <p className="text-sm font-semibold text-slate-200">
                Your account is protected
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Profile changes are saved to your BriefReady AI
                account. Editing these details does not change
                your password.
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || !hasChanges}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          {saving ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// PASSWORD INPUT

function PasswordInput({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          required
          autoComplete="new-password"
          placeholder={placeholder}
          className="w-full rounded-xl border border-white/10 bg-[#080B16] py-3.5 pl-12 pr-12 text-sm text-white outline-none focus:border-cyan-500"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
        >
          {visible ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );
}

// ACCOUNT & SECURITY

function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      newPassword.length < 8 ||
      newPassword.length > 72
    ) {
      toast.error(
        "New password must contain 8 to 72 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("Choose a different new password.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        "/auth/change-password",
        {
          currentPassword,
          newPassword,
          confirmPassword
        }
      );

      toast.success(
        response.data?.message ||
        "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Could not change your password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-7 rounded-xl border border-cyan-500/15 bg-cyan-500/5 p-4">
        <div className="flex gap-3">
          <ShieldCheck
            size={22}
            className="shrink-0 text-cyan-400"
          />

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Protect your account
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Enter your current password before creating a new one.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <PasswordInput
          label="Current password"
          value={currentPassword}
          onChange={setCurrentPassword}
          visible={showCurrent}
          onToggle={() => setShowCurrent(!showCurrent)}
          placeholder="Enter current password"
        />

        <PasswordInput
          label="New password"
          value={newPassword}
          onChange={setNewPassword}
          visible={showNew}
          onToggle={() => setShowNew(!showNew)}
          placeholder="Enter new password"
        />

        <PasswordInput
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          visible={showConfirm}
          onToggle={() => setShowConfirm(!showConfirm)}
          placeholder="Confirm new password"
        />

        <div className="rounded-xl border border-white/10 bg-[#080B16] p-4 text-xs text-slate-400">
          <p className="mb-2 font-semibold text-slate-200">
            Password requirements
          </p>

          <p>• Minimum 8 characters</p>
          <p>• Maximum 72 characters</p>
          <p>• Confirmation must match the new password</p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
        >
          {saving ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Updating...
            </>
          ) : (
            <>
              <KeyRound size={17} />
              Change Password
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// PREFERENCES

function PreferencesSettings() {
  const {
    preferences,
    updatePreferences,
    resetPreferences
  } = usePreferences();

  const updatePreference = (key, value) => {
    updatePreferences({
      [key]: value
    });
  };

  const savePreferences = () => {
    // PreferencesContext automatically saves changes.
    toast.success("Preferences saved successfully.");
  };

  const handleReset = () => {
    resetPreferences();
    toast.success("Preferences restored to defaults.");
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h3 className="text-lg font-bold">
          Workspace experience
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Choose how you want to use BriefReady AI.
        </p>
      </div>

      <div className="divide-y divide-white/10">
        <SettingRow
          icon={Moon}
          title="Appearance"
          description="Choose your preferred application appearance."
        >
          <div className="flex flex-wrap gap-2">
            {[
              {
                value: "light",
                label: "Light",
                icon: Sun
              },
              {
                value: "dark",
                label: "Dark",
                icon: Moon
              },
              {
                value: "system",
                label: "System",
                icon: Monitor
              }
            ].map((option) => {
              const Icon = option.icon;

              const active =
                preferences.appearance === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updatePreference(
                      "appearance",
                      option.value
                    )
                  }
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "border-violet-500 bg-violet-500/15 text-violet-300"
                      : "border-white/10 text-slate-400 hover:bg-white/5"
                  }`}
                >
                  <Icon size={14} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </SettingRow>

        <SettingRow
          icon={LayoutGrid}
          title="Workspace density"
          description="Choose how compact your workspace content should be."
        >
          <select
            value={preferences.density}
            onChange={(event) =>
              updatePreference(
                "density",
                event.target.value
              )
            }
            className="rounded-lg border border-white/10 bg-[#080B16] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="comfortable">
              Comfortable
            </option>

            <option value="compact">
              Compact
            </option>
          </select>
        </SettingRow>

        <SettingRow
          icon={LayoutDashboard}
          title="Default dashboard view"
          description="Choose the dashboard section you prefer to start with."
        >
          <select
            value={preferences.defaultDashboardView}
            onChange={(event) =>
              updatePreference(
                "defaultDashboardView",
                event.target.value
              )
            }
            className="rounded-lg border border-white/10 bg-[#080B16] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="overview">
              Overview
            </option>

            <option value="projects">
              Projects
            </option>

            <option value="activity">
              Recent activity
            </option>
          </select>
        </SettingRow>

        <SettingRow
          icon={Sparkles}
          title="Default analysis approach"
          description="Select the analysis approach you prefer for new projects."
        >
          <select
            value={preferences.defaultAnalysisApproach}
            onChange={(event) =>
              updatePreference(
                "defaultAnalysisApproach",
                event.target.value
              )
            }
            className="rounded-lg border border-white/10 bg-[#080B16] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="balanced">
              Balanced
            </option>

            <option value="detailed">
              Detailed
            </option>

            <option value="quick">
              Quick review
            </option>
          </select>
        </SettingRow>

        <SettingRow
          icon={Info}
          title="Welcome guidance"
          description="Show introductory guidance when available."
        >
          <Toggle
            label="Welcome guidance"
            checked={preferences.showWelcomeGuidance}
            onChange={(value) =>
              updatePreference(
                "showWelcomeGuidance",
                value
              )
            }
          />
        </SettingRow>
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={savePreferences}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <Save size={17} />
          Save Preferences
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
        >
          <RefreshCw size={16} />
          Reset Defaults
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-blue-500/15 bg-blue-500/5 p-4">
        <p className="text-xs leading-5 text-slate-400">
          Your preferences are shared across the application
          through Preferences Context and saved automatically
          in this browser.
        </p>
      </div>
    </div>
  );
}

// NOTIFICATIONS

function NotificationsSettings() {
  const [notifications, setNotifications] = useState(
    () =>
      readStorage(
        "briefready_notifications",
        defaultNotifications
      )
  );

  const notificationItems = [
    {
      key: "projectUpdates",
      title: "Project updates",
      description: "Changes to your project information and progress.",
      icon: FolderKanban
    },
    {
      key: "analysisComplete",
      title: "Analysis completion",
      description: "Get notified when a project analysis is completed.",
      icon: FileCheck
    },
    {
      key: "riskAlerts",
      title: "Risk alerts",
      description: "Important risks identified during project analysis.",
      icon: AlertTriangle
    },
    {
      key: "conflictAlerts",
      title: "Requirement conflict alerts",
      description: "Updates when contradictory requirements are detected.",
      icon: Activity
    },
    {
      key: "securityAlerts",
      title: "Security notifications",
      description: "Important account and security-related notifications.",
      icon: ShieldCheck
    },
    {
      key: "productUpdates",
      title: "Product updates",
      description: "New BriefReady AI features and announcements.",
      icon: Bell
    }
  ];

  const updateNotification = (key, value) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const saveNotifications = () => {
    try {
      saveStorage(
        "briefready_notifications",
        notifications
      );

      toast.success(
        "Notification preferences saved."
      );
    } catch {
      toast.error(
        "Could not save notification preferences."
      );
    }
  };

  const resetNotifications = () => {
    try {
      setNotifications(defaultNotifications);

      saveStorage(
        "briefready_notifications",
        defaultNotifications
      );

      toast.success(
        "Notification settings reset."
      );
    } catch {
      toast.error(
        "Could not reset notification settings."
      );
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">
        <div className="flex gap-3">
          <Bell
            size={21}
            className="shrink-0 text-amber-400"
          />

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Manage your notifications
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Select which types of notifications you want to
              enable. These settings are stored locally in
              this browser.
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-white/10">
        {notificationItems.map((item) => (
          <SettingRow
            key={item.key}
            icon={item.icon}
            title={item.title}
            description={item.description}
          >
            <Toggle
              label={item.title}
              checked={Boolean(notifications[item.key])}
              onChange={(value) =>
                updateNotification(item.key, value)
              }
            />
          </SettingRow>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={saveNotifications}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <Save size={17} />
          Save Notifications
        </button>

        <button
          type="button"
          onClick={resetNotifications}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
        >
          <RefreshCw size={16} />
          Reset
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-[#080B16] p-4">
        <div className="flex items-start gap-3">
          <Info
            size={18}
            className="mt-0.5 text-slate-400"
          />

          <p className="text-xs leading-5 text-slate-400">
            These controls save your notification preferences.
            Actual email, browser push and real-time
            notifications require notification delivery
            services to be connected separately.
          </p>
        </div>
      </div>
    </div>
  );
}

// DATA & PRIVACY

function PrivacySettings({
  user,
  preferences,
  resetPreferences
}) {
  const [exporting, setExporting] = useState(false);

  const handleExport = () => {
    try {
      setExporting(true);

      const exportData = {
        application: "BriefReady AI",
        exportedAt: new Date().toISOString(),

        account: {
          name: user?.name || "",
          email: user?.email || "",
          role: user?.role || ""
        },

        preferences,

        notifications: readStorage(
          "briefready_notifications",
          defaultNotifications
        )
      };

      const blob = new Blob(
        [JSON.stringify(exportData, null, 2)],
        {
          type: "application/json"
        }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        "briefready-account-export.json";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      toast.success(
        "Account settings export downloaded."
      );
    } catch {
      toast.error(
        "Could not export your account settings."
      );
    } finally {
      setExporting(false);
    }
  };

  const clearLocalSettings = () => {
    const confirmed = window.confirm(
      "Reset your saved Preferences and Notifications on this browser? This will not delete your account or projects."
    );

    if (!confirmed) return;

    try {
      resetPreferences();

      localStorage.removeItem(
        "briefready_notifications"
      );

      toast.success(
        "Local settings have been reset."
      );
    } catch {
      toast.error(
        "Could not clear local settings."
      );
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-7 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
        <div className="flex gap-3">
          <ShieldCheck
            size={22}
            className="shrink-0 text-emerald-400"
          />

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Your data matters
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Manage your locally saved settings and export
              basic account information.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-bold">
          Your account information
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Information associated with your current account.
        </p>
      </div>

      <div className="mb-7 rounded-xl border border-white/10 bg-[#080B16] p-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-400">
              Name
            </span>

            <span className="text-right text-sm font-medium text-white">
              {user?.name || "Not available"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-400">
              Email
            </span>

            <span className="break-all text-right text-sm font-medium text-white">
              {user?.email || "Not available"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-400">
              Account role
            </span>

            <span className="rounded-lg bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
              {user?.role || "User"}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <SettingRow
          icon={Download}
          title="Export account settings"
          description="Download your basic account information and locally saved preferences as a JSON file."
        >
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50"
          >
            {exporting ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <FileJson size={15} />
            )}

            Export JSON
          </button>
        </SettingRow>

        <SettingRow
          icon={Trash2}
          title="Clear local settings"
          description="Reset Preferences and Notifications saved in this browser. Your account and projects will not be deleted."
        >
          <button
            type="button"
            onClick={clearLocalSettings}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
          >
            <Trash2 size={15} />
            Clear Settings
          </button>
        </SettingRow>
      </div>

      <div className="mt-8 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">
        <div className="flex gap-3">
          <ShieldAlert
            size={20}
            className="shrink-0 text-amber-400"
          />

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Account deletion
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Permanent account deletion is not enabled here.
              It should be implemented through a protected
              backend workflow with identity verification and
              clear confirmation before deleting account data.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-white/10 bg-[#080B16] p-4">
        <div className="flex gap-3">
          <Info
            size={18}
            className="mt-0.5 text-slate-400"
          />

          <p className="text-xs leading-5 text-slate-400">
            The JSON export includes basic account information
            and browser preferences. It does not export your
            projects, analyses, passwords or complete database
            records.
          </p>
        </div>
      </div>
    </div>
  );
}

// MAIN SETTINGS PAGE

export default function Settings() {
  const {
    user,
    logout,
    updateProfile
  } = useAuth();

  const {
    preferences,
    resetPreferences
  } = usePreferences();

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] =
    useState("profile");

  const handleLogout = async () => {
    try {
      await logout();

      toast.success(
        "You have been logged out."
      );

      navigate("/login", {
        replace: true
      });
    } catch (error) {
      console.error("Logout error:", error);

      toast.error(
        "Could not log out. Please try again."
      );
    }
  };

  const handleNavigation = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const renderSection = (section) => {
    switch (section.id) {
      case "profile":
        return (
          <ProfileSettings
            user={user}
            updateProfile={updateProfile}
          />
        );

      case "security":
        return <SecuritySettings />;

      case "preferences":
        return <PreferencesSettings />;

      case "notifications":
        return <NotificationsSettings />;

      case "privacy":
        return (
          <PrivacySettings
            user={user}
            preferences={preferences}
            resetPreferences={resetPreferences}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#080B16] text-white">
      {menuOpen && (
        <button
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#0D1324] p-5 transition-transform duration-300 lg:translate-x-0 ${
          menuOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="mb-12 flex items-center justify-between">
          <button
            onClick={() =>
              handleNavigation("/dashboard")
            }
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-violet-600 p-2.5">
              <Sparkles size={23} />
            </div>

            <span className="text-xl font-bold">
              BriefReady{" "}
              <span className="text-violet-400">
                AI
              </span>
            </span>
          </button>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-slate-400 lg:hidden"
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                onClick={() =>
                  handleNavigation(item.path)
                }
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}

          <button
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-3 rounded-xl bg-violet-600/15 px-4 py-3 text-left text-sm font-semibold text-violet-300"
          >
            <SettingsIcon size={19} />
            Settings
          </button>
        </nav>

        <div className="mt-auto">
          <div className="flex items-center gap-3 border-t border-white/10 pt-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user?.name || "User"}
              </p>

              <p className="truncate text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>

            <button
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-[#080B16]/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Workspace / Settings
              </p>

              <h1 className="text-lg font-bold sm:text-xl">
                Settings
              </h1>
            </div>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-2.5 text-violet-300">
            <SettingsIcon size={20} />
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          <motion.section
            initial={{
              opacity: 0,
              y: 15
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            className="mb-8"
          >
            <Link
              to="/dashboard"
              className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Workspace Settings
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Personalize and manage your BriefReady AI
              experience.
            </p>
          </motion.section>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            {/* SETTINGS MENU */}

            <aside className="h-fit rounded-2xl border border-white/10 bg-[#101629] p-3">
              <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
                General Settings
              </p>

              <div className="space-y-1">
                {settingsSections.map((section) => {
                  const Icon = section.icon;

                  const active =
                    activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      onClick={() =>
                        setActiveSection(section.id)
                      }
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                        active
                          ? "border border-violet-500/20 bg-violet-500/10 text-white"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={19}
                        className={
                          active
                            ? "text-violet-400"
                            : ""
                        }
                      />

                      <span className="flex-1 text-sm font-medium">
                        {section.title}
                      </span>

                      {active && (
                        <ChevronRight
                          size={16}
                          className="text-violet-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* SETTINGS PANEL */}

            <motion.section
              key={activeSection}
              initial={{
                opacity: 0,
                y: 10
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
              className="min-h-[420px] rounded-2xl border border-white/10 bg-[#101629] p-6 sm:p-8"
            >
              {settingsSections.map((section) => {
                if (
                  activeSection !== section.id
                ) {
                  return null;
                }

                const Icon = section.icon;

                return (
                  <div key={section.id}>
                    <div className="mb-8 flex items-center gap-4">
                      <div
                        className={`rounded-xl p-3 ${section.bg}`}
                      >
                        <Icon
                          size={24}
                          className={section.color}
                        />
                      </div>

                      <div>
                        <h2 className="text-xl font-bold">
                          {section.title}
                        </h2>

                        <p className="mt-1 text-sm text-slate-400">
                          {section.description}
                        </p>
                      </div>
                    </div>

                    {renderSection(section)}
                  </div>
                );
              })}
            </motion.section>
          </div>

          <p className="mt-8 text-center text-xs text-slate-600">
            BriefReady AI · From scattered conversations
            to development-ready clarity.
          </p>
        </div>
      </main>
    </div>
  );
}
