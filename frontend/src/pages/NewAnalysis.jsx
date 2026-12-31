
import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Upload,
  X,
  LoaderCircle,
  ShieldCheck,
  FolderKanban,
  ClipboardList
} from "lucide-react";
import { toast } from "sonner";
import { getProjects } from "../services/projectService";
import { analyzeProject } from "../services/analysisService";

const exampleText = `We need an ecommerce website for our retail business.

Customers should be able to register and log in.
Customers should be able to search for products.
The website must support online payments.
We need an admin panel to manage products and orders.
Customers should be able to track their deliveries.
The website should be fast and work well on mobile devices.
We have not decided which payment gateway to use.
The system should protect customer information.`;

export default function NewAnalysis() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [content, setContent] = useState("");
  const [inputType, setInputType] = useState("pasted_text");
  const [fileName, setFileName] = useState("");
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await getProjects();
        const items = data.projects || [];

        setProjects(items);

        if (items.length > 0) {
          setProjectId(items[0]._id);
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Could not load your projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, []);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["txt", "md"].includes(extension)) {
      toast.error("Please upload a .txt or .md file.");
      event.target.value = "";
      return;
    }

    if (file.size > 100 * 1024) {
      toast.error("File size must be less than 100 KB.");
      event.target.value = "";
      return;
    }

    try {
      const text = await file.text();

      if (!text.trim()) {
        toast.error("The selected file is empty.");
        return;
      }

      setContent(text);
      setFileName(file.name);
      setInputType("text_file");
      toast.success("File loaded successfully.");
    } catch {
      toast.error("Could not read this file.");
    }

    event.target.value = "";
  };

  const handleAnalyze = async () => {
    if (!projectId) {
      toast.error("Please create a project first.");
      return;
    }

    if (content.trim().length < 20) {
      toast.error("Please enter at least 20 characters.");
      return;
    }

    try {
      setAnalyzing(true);

      const result = await analyzeProject({
        projectId,
        content,
        inputType
      });

      toast.success("Requirement analysis completed.");

      navigate(`/analysis/${result.analysis._id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B16] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-violet-500/15 p-3 text-violet-300">
              <Sparkles size={26} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
                Requirement intelligence
              </p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                New Analysis
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
            Turn client conversations, emails and meeting notes into organized
            software requirements. Review every suggestion before approving it.
          </p>
        </motion.div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#11182B] p-5 sm:p-7">
          <label className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <FolderKanban size={17} className="text-violet-300" />
            Select project
          </label>

          {loadingProjects ? (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <LoaderCircle size={17} className="animate-spin" />
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
              <p className="text-sm text-amber-200">
                You don't have a project yet. Create a project before starting an analysis.
              </p>
              <Link
                to="/projects"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200"
              >
                <FolderKanban size={16} /> Go to My Projects
              </Link>
            </div>
          ) : (
            <select
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm outline-none focus:border-violet-500"
            >
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-[#11182B] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-bold">
                <FileText size={19} className="text-cyan-300" />
                Client communication
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Paste messages or upload a supported text document.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setContent(exampleText);
                  setFileName("");
                  setInputType("pasted_text");
                }}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
              >
                Load example
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-300 hover:bg-violet-500/20"
              >
                <Upload size={15} /> Upload text file
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFile}
                className="hidden"
              />
            </div>
          </div>

          {fileName && (
            <div className="mt-4 flex items-center justify-between rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2">
              <span className="flex items-center gap-2 truncate text-xs text-cyan-300">
                <FileText size={15} /> {fileName}
              </span>

              <button
                onClick={() => {
                  setFileName("");
                  setContent("");
                  setInputType("pasted_text");
                }}
                className="rounded p-1 text-slate-400 hover:text-white"
                aria-label="Remove uploaded file content"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <textarea
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              setInputType("pasted_text");
              setFileName("");
            }}
            maxLength={100000}
            rows={15}
            placeholder={`Paste your client's WhatsApp messages, email, meeting notes or project description here...\n\nExample:\nThe client wants an ecommerce website. Customers should be able to register and log in...`}
            className="mt-5 w-full resize-y rounded-xl border border-white/10 bg-[#080B16] p-4 text-sm leading-7 text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-500"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{content.length.toLocaleString()} / 100,000 characters</span>
            <span>Supported upload: TXT and MD · Maximum 100 KB</span>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck size={21} className="mt-0.5 shrink-0 text-cyan-300" />
            <div>
              <h3 className="text-sm font-semibold text-cyan-200">
                Human review comes first
              </h3>
              <p className="mt-1 text-xs leading-6 text-slate-400">
                Extracted items are suggestions. Review the original evidence
                and confirm requirements yourself before treating them as approved.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            onClick={() => {
              setContent("");
              setFileName("");
              setInputType("pasted_text");
            }}
            disabled={analyzing}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            Clear input
          </button>

          <button
            onClick={handleAnalyze}
            disabled={analyzing || loadingProjects || projects.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3 text-sm font-bold shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze Requirements
              </>
            )}
          </button>
        </div>

        <div className="mt-8 flex items-center gap-2 text-xs text-slate-600">
          <ClipboardList size={15} />
          Analysis is saved to your selected project.
        </div>
      </div>
    </div>
  );
}
