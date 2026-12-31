
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  FolderKanban,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  UserRound,
  ArrowLeft,
  LoaderCircle,
  GitBranch
} from "lucide-react";

import { Link } from "react-router-dom";
import { toast } from "sonner";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject
} from "../services/projectService";

const initialForm = {
  title: "",
  description: "",
  clientName: "",
  status: "Planning",
  priority: "Medium"
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchProjects = async () => {
    try {
      setLoading(true);

      const data = await getProjects();

      setProjects(data.projects || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setForm(initialForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setForm({
      title: project.title || "",
      description: project.description || "",
      clientName: project.clientName || "",
      status: project.status || "Planning",
      priority: project.priority || "Medium"
    });

    setEditingId(project._id);
    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.title.trim().length < 2) {
      toast.error(
        "Enter a project title with at least 2 characters."
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateProject(editingId, {
          ...form,
          title: form.title.trim()
        });

        toast.success("Project updated successfully.");
      } else {
        await createProject({
          ...form,
          title: form.title.trim()
        });

        toast.success("Project created successfully.");
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchProjects();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not save project."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProject(project._id);

      setProjects((previous) =>
        previous.filter((item) => item._id !== project._id)
      );

      toast.success("Project deleted successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not delete project."
      );
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      (project.title || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (project.clientName || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || project.status === filter;

    return matchesSearch && matchesFilter;
  });

  const statusStyle = (status) => {
    const styles = {
      Planning:
        "bg-violet-500/10 text-violet-300 border-violet-400/20",
      "In Progress":
        "bg-cyan-500/10 text-cyan-300 border-cyan-400/20",
      Completed:
        "bg-green-500/10 text-green-300 border-green-400/20",
      "On Hold":
        "bg-amber-500/10 text-amber-300 border-amber-400/20"
    };

    return styles[status] || styles.Planning;
  };

  const priorityStyle = (priority) => {
    const styles = {
      Low: "text-green-400",
      Medium: "text-amber-400",
      High: "text-red-400"
    };

    return styles[priority] || styles.Medium;
  };

  return (
    <div className="min-h-screen bg-[#080B16] px-5 py-7 text-white sm:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <Link
          to="/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-violet-500/15 p-3 text-violet-300">
                <FolderKanban size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  My Projects
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  Manage your software projects in one workspace.
                </p>
              </div>

            </div>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >
            <Plus size={18} />
            Create Project
          </button>

        </div>

        {/* STATISTICS */}

        <div className="mt-9 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#11182B] p-5">
            <p className="text-sm text-slate-400">
              Total Projects
            </p>

            <p className="mt-3 text-3xl font-bold">
              {projects.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11182B] p-5">
            <p className="text-sm text-slate-400">
              In Progress
            </p>

            <p className="mt-3 text-3xl font-bold text-cyan-300">
              {projects.filter(
                (p) => p.status === "In Progress"
              ).length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11182B] p-5">
            <p className="text-sm text-slate-400">
              Completed
            </p>

            <p className="mt-3 text-3xl font-bold text-green-300">
              {projects.filter(
                (p) => p.status === "Completed"
              ).length}
            </p>
          </div>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">

          <div className="relative flex-1">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or clients..."
              className="w-full rounded-xl border border-white/10 bg-[#11182B] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500"
            />

          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#11182B] px-4 py-3 text-sm text-slate-300 outline-none focus:border-violet-500"
          >
            <option>All</option>
            <option>Planning</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>

        </div>

        {/* PROJECT LIST */}

        {loading ? (

          <div className="flex justify-center py-24">
            <LoaderCircle
              className="animate-spin text-violet-400"
              size={32}
            />
          </div>

        ) : filteredProjects.length === 0 ? (

          <div className="mt-8 rounded-3xl border border-dashed border-white/10 bg-[#11182B]/60 px-6 py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
              <FolderKanban size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold">
              {projects.length === 0
                ? "Your workspace is empty"
                : "No matching projects"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              {projects.length === 0
                ? "Create your first project to start organizing client requirements and decisions."
                : "Try changing your search or project status filter."}
            </p>

            {projects.length === 0 && (
              <button
                onClick={openCreateModal}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
              >
                <Plus size={17} />
                Create your first project
              </button>
            )}

          </div>

        ) : (

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filteredProjects.map((project, index) => (

              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="group rounded-2xl border border-white/10 bg-[#11182B] p-6 transition hover:-translate-y-1 hover:border-violet-400/30"
              >

                {/* CARD HEADER */}

                <div className="flex items-start justify-between gap-3">

                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
                    <FolderKanban size={22} />
                  </div>

                  <div className="flex gap-1">

                    <button
                      onClick={() => openEditModal(project)}
                      title="Edit project"
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(project)}
                      title="Delete project"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

                {/* PROJECT INFORMATION */}

                <h3 className="mt-5 break-words text-lg font-bold">
                  {project.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                  {project.description ||
                    "No project description added."}
                </p>

                {project.clientName && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                    <UserRound size={14} />
                    {project.clientName}
                  </p>
                )}

                {/* STATUS AND PRIORITY */}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyle(project.status)}`}
                  >
                    {project.status}
                  </span>

                  <span
                    className={`text-xs font-semibold ${priorityStyle(project.priority)}`}
                  >
                    {project.priority} priority
                  </span>

                </div>

                {/* CREATED DATE */}

                <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />

                  Created{" "}
                  {project.createdAt
                    ? new Date(project.createdAt).toLocaleDateString()
                    : "Recently"}
                </p>

                {/* DEPENDENCY GRAPH BUTTON */}

                <Link
                  to={`/projects/${project._id}/dependency-graph`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-500/20"
                >
                  <GitBranch size={17} />
                  Explore Dependency Graph
                </Link>

              </motion.div>

            ))}

          </div>

        )}

      </div>

      {/* CREATE / EDIT PROJECT MODAL */}

      <AnimatePresence>

        {modalOpen && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !saving
              ) {
                setModalOpen(false);
              }
            }}
          >

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="my-8 w-full max-w-xl rounded-3xl border border-white/10 bg-[#11182B] p-6 shadow-2xl sm:p-8"
            >

              {/* MODAL HEADER */}

              <div className="mb-7 flex items-center justify-between">

                <div>
                  <h2 className="text-xl font-bold">
                    {editingId
                      ? "Edit Project"
                      : "Create New Project"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Add the basic information about your project.
                  </p>
                </div>

                <button
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  <X size={20} />
                </button>

              </div>

              {/* PROJECT FORM */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Project title *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Student Management System"
                    className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />

                </div>

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Description
                  </label>

                  <textarea
                    name="description"
                    rows={3}
                    maxLength={2000}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="What are you planning to build?"
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />

                </div>

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Client name
                  </label>

                  <input
                    name="clientName"
                    value={form.clientName}
                    onChange={handleChange}
                    placeholder="Enter client or organization"
                    className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />

                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>

                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      <option>Planning</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                      <option>On Hold</option>
                    </select>

                  </div>

                  <div>

                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Priority
                    </label>

                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>

                  </div>

                </div>

                {/* MODAL ACTIONS */}

                <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {saving && (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                    )}

                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Save Changes"
                        : "Create Project"}

                  </button>

                </div>

              </form>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}
