
import { Link, useParams } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import DependencyGraph from "../components/dependency-graph/DependencyGraph";

export default function DependencyGraphPage() {
  const { projectId } = useParams();

  return (
    <div className="min-h-screen bg-[#080B16] px-4 py-6 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-[1600px]">

        <Link
          to="/projects"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </Link>

        <DependencyGraph projectId={projectId} />

      </div>

    </div>
  );
}
