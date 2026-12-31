
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  FileSearch,
  ShieldAlert,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  CircleHelp,
  BarChart3,
  AlertTriangle,
  RefreshCw,
  Gauge
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import { getDashboardStats } from "../services/dashboardService";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "My Projects", icon: FolderKanban, path: "/projects" },
  { label: "New Analysis", icon: Sparkles, path: "/analysis/new" },
  { label: "Settings", icon: Settings, path: "/settings" }
];

const initialStats = {
  totalProjects: 0,
  totalAnalyses: 0,
  totalRequirements: 0,
  openConflicts: 0,
  openRisks: 0,
  criticalRisks: 0,
  averageReadiness: 0
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const response = await getDashboardStats();

      if (!response.success || !response.stats) {
        throw new Error("Invalid dashboard response.");
      }

      setStats({
        ...initialStats,
        ...response.stats
      });
    } catch (error) {
      console.error("Dashboard statistics error:", error);
      setLoadError(true);
      toast.error("Could not load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("You have been logged out.");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Could not log out. Please try again.");
    }
  };

  const handleNavigation = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const cards = [
    {
      title: "Total Projects",
      value: stats.totalProjects,
      note: "Projects in your workspace",
      icon: FolderKanban,
      color: "text-violet-400",
      action: () => navigate("/projects")
    },
    {
      title: "Total Analyses",
      value: stats.totalAnalyses,
      note: "Requirement analyses completed",
      icon: BarChart3,
      color: "text-blue-400",
      action: () => navigate("/analysis/new")
    },
    {
      title: "Requirements",
      value: stats.totalRequirements,
      note: "Requirements extracted",
      icon: FileSearch,
      color: "text-cyan-400",
      action: () => navigate("/analysis/new")
    },
    {
      title: "Open Conflicts",
      value: stats.openConflicts,
      note: "Conflicts awaiting resolution",
      icon: ShieldAlert,
      color: "text-amber-400",
      action: () => navigate("/projects")
    },
    {
      title: "Open Risks",
      value: stats.openRisks,
      note: `${stats.criticalRisks} critical risks`,
      icon: AlertTriangle,
      color: "text-red-400",
      action: () => navigate("/projects")
    },
    {
      title: "Average Readiness",
      value: `${stats.averageReadiness}%`,
      note: "Average across your analyses",
      icon: Gauge,
      color: "text-emerald-400",
      action: () => navigate("/projects")
    }
  ];

  return (
    <div className="min-h-screen bg-[#080B16] text-white">

      {/* MOBILE OVERLAY */}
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
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* LOGO */}
        <div className="mb-12 flex items-center justify-between">
          <button
            onClick={() => {
              setMenuOpen(false);
              navigate("/dashboard");
            }}
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-violet-600 p-2.5">
              <Sparkles size={23} />
            </div>

            <span className="text-xl font-bold">
              BriefReady <span className="text-violet-400">AI</span>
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

        {/* WORKSPACE */}
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.label === "Overview";

            return (
              <button
                key={item.label}
                onClick={() => handleNavigation(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  active
                    ? "bg-violet-600/15 font-semibold text-violet-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* USER PROFILE */}
        <div className="mt-auto space-y-2">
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

        {/* HEADER */}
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
                Workspace / Overview
              </p>

              <h1 className="text-lg font-bold sm:text-xl">
                Dashboard
              </h1>
            </div>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            className="rounded-xl border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={19}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </header>

        <div className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* WELCOME SECTION */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950/80 via-[#151D33] to-cyan-950/40 p-7 sm:p-10"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
                <Sparkles size={14} />
                YOUR AI WORKSPACE
              </span>

              <h2 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl">
                Welcome, {user?.name?.split(" ")[0] || "there"}!
                <br />

                <span className="text-violet-300">
                  Let's build with clarity.
                </span>
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-slate-300">
                Transform scattered client conversations into structured
                requirements, clear decisions and actionable project briefs.
              </p>

              <button
                onClick={() => navigate("/analysis/new")}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-[#101629] transition hover:-translate-y-0.5 hover:bg-violet-100"
              >
                <Sparkles size={18} />
                Start New Analysis
                <ArrowUpRight size={17} />
              </button>
            </div>
          </motion.section>

          {/* STATISTICS */}
          <section className="mt-9">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Workspace overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your project intelligence at a glance.
                </p>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200 disabled:opacity-50"
              >
                <RefreshCw size={14} />
                Refresh statistics
              </button>
            </div>

            {loadError && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                <p className="text-sm text-red-300">
                  Dashboard statistics could not be loaded.
                </p>

                <button
                  onClick={loadDashboard}
                  className="text-sm font-semibold text-red-300 hover:text-white"
                >
                  Try again
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <motion.button
                    key={card.title}
                    onClick={card.action}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-2xl border border-white/10 bg-[#11182B] p-6 text-left transition hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#151D33]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        {card.title}
                      </p>

                      <Icon className={card.color} size={21} />
                    </div>

                    <p className="mt-5 text-4xl font-bold">
                      {loading ? (
                        <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-white/10" />
                      ) : (
                        card.value
                      )}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {card.note}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* READINESS SUMMARY */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#11182B] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
                  <Gauge size={22} />
                </div>

                <div>
                  <h3 className="font-bold">
                    Workspace readiness
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    Average readiness across your analyses.
                  </p>
                </div>
              </div>

              <p className="text-3xl font-bold text-emerald-300">
                {loading ? "..." : `${stats.averageReadiness}%`}
              </p>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.min(
                    Math.max(stats.averageReadiness, 0),
                    100
                  )}%`
                }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              This is an average of stored analysis readiness scores, not a
              certification that the project is development-ready.
            </p>
          </section>

          {/* NEXT STEP */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 rounded-2xl border border-white/10 bg-[#11182B] p-6 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
                <CircleHelp size={22} />
              </div>

              <div>
                <h3 className="font-bold">
                  Your next step
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Analyze your client conversations to discover requirements,
                  missing information and project risks.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/analysis/new")}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
            >
              Start analyzing requirements
              <ArrowUpRight size={16} />
            </button>
          </motion.section>

          {/* FOOTER */}
          <p className="mt-8 text-center text-xs text-slate-600">
            BriefReady AI · From scattered conversations to development-ready clarity.
          </p>
        </div>
      </main>
    </div>
  );
}
