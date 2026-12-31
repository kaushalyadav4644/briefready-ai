
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType
} from "@xyflow/react";

import {
  GitBranch,
  RefreshCw,
  AlertCircle,
  FileSearch,
  CheckCircle2,
  Clock3,
  X,
  LoaderCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  Route,
  Layers3,
  AlertTriangle,
  Filter,
  Network,
  Info,
  Download
} from "lucide-react";

import { toast } from "sonner";

import api from "../../services/api";

import RequirementNode from "./RequirementNode";

import {
  exportDependencyReport
} from "../../utils/dependencyReportPdf";

import "./dependencyGraph.css";
import "@xyflow/react/dist/style.css";

const nodeTypes = {
  requirement: RequirementNode
};

const emptySummary = {
  criticalPathLength: 0,
  criticalPathNodes: 0,
  maximumDependencyDepth: 0,
  blockedRequirements: 0,
  blockedChainRequirements: 0,
  affectedRequirements: 0,
  criticalDependencies: 0,
  hasCycles: false,
  criticalPathAvailable: false
};

export default function DependencyGraph({ projectId }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [selectedNode, setSelectedNode] = useState(null);
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);
  const [exporting, setExporting] = useState(false);

  const graphRef = useRef(null);

  const [summary, setSummary] = useState({
    totalRequirements: 0,
    confirmed: 0,
    unclear: 0,
    conflicting: 0,
    inferredDependencies: 0,
    criticalDependencies: 0,
    affectedRequirements: 0
  });

  const [intelligenceSummary, setIntelligenceSummary] =
    useState(emptySummary);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // BUILD DEPENDENCY INTELLIGENCE
  // ==========================================

  const buildDependencyIntelligence = (
    originalNodes,
    originalEdges
  ) => {
    const incoming = new Map();
    const outgoing = new Map();

    originalNodes.forEach((node) => {
      incoming.set(node.id, []);
      outgoing.set(node.id, []);
    });

    originalEdges.forEach((edge) => {
      if (
        incoming.has(edge.target) &&
        outgoing.has(edge.source)
      ) {
        incoming.get(edge.target).push(edge.source);
        outgoing.get(edge.source).push(edge.target);
      }
    });

    const nodeLookup = new Map(
      originalNodes.map((node) => [node.id, node])
    );

    const enhancedNodes = originalNodes.map((node) => {
      const upstreamIds = incoming.get(node.id) || [];
      const downstreamIds = outgoing.get(node.id) || [];

      const upstreamNodes = upstreamIds
        .map((id) => nodeLookup.get(id))
        .filter(Boolean);

      const downstreamNodes = downstreamIds
        .map((id) => nodeLookup.get(id))
        .filter(Boolean);

      const isOwnCritical =
        node.data.status === "blocked" ||
        node.data.originalStatus === "conflicting" ||
        node.data.originalStatus === "missing";

      const criticalUpstream = upstreamNodes.filter(
        (dependency) =>
          dependency.data.status === "blocked" ||
          dependency.data.originalStatus === "conflicting" ||
          dependency.data.originalStatus === "missing"
      );

      const isCriticalPath = Boolean(
        node.data.isCriticalPath
      );

      const isInBlockedChain = Boolean(
        node.data.isInBlockedChain
      );

      const isCriticalDependency =
        Boolean(node.data.isCriticalDependency) ||
        isOwnCritical ||
        criticalUpstream.length > 0 ||
        isCriticalPath;

      let dependencyExplanation =
        "No direct dependency relationship identified.";

      if (upstreamNodes.length > 0) {
        const dependencyNames = upstreamNodes
          .map(
            (dependency) =>
              dependency.data.code || dependency.id
          )
          .join(", ");

        dependencyExplanation =
          `This requirement depends on ${dependencyNames}.`;
      }

      if (criticalUpstream.length > 0) {
        const criticalNames = criticalUpstream
          .map(
            (dependency) =>
              dependency.data.code || dependency.id
          )
          .join(", ");

        dependencyExplanation +=
          ` Critical upstream requirement: ${criticalNames}.`;
      }

      if (isOwnCritical) {
        dependencyExplanation =
          "This requirement is currently blocked, missing, or conflicting and needs attention.";
      }

      if (isCriticalPath) {
        dependencyExplanation +=
          " This requirement belongs to the longest dependency path.";
      }

      if (isInBlockedChain) {
        dependencyExplanation +=
          " This requirement is downstream of a blocked or unresolved requirement.";
      }

      return {
        ...node,
        data: {
          ...node.data,

          upstreamCount:
            node.data.upstreamCount ?? upstreamIds.length,

          downstreamCount:
            node.data.downstreamCount ?? downstreamIds.length,

          impactCount:
            node.data.impactCount ?? downstreamIds.length,

          downstreamImpactCount:
            node.data.downstreamImpactCount ?? downstreamIds.length,

          isCriticalPath,
          isInBlockedChain,
          isCriticalDependency,

          dependencyExplanation:
            node.data.dependencyExplanation ||
            dependencyExplanation,

          upstreamRequirements: upstreamNodes.map(
            (dependency) => ({
              id: dependency.id,
              code: dependency.data.code,
              label: dependency.data.label,
              status: dependency.data.status
            })
          ),

          downstreamRequirements: downstreamNodes.map(
            (dependency) => ({
              id: dependency.id,
              code: dependency.data.code,
              label: dependency.data.label,
              status: dependency.data.status
            })
          )
        }
      };
    });

    const criticalDependencies = enhancedNodes.filter(
      (node) => node.data.isCriticalDependency
    ).length;

    const affectedRequirements = enhancedNodes.filter(
      (node) => node.data.impactCount > 0
    ).length;

    return {
      nodes: enhancedNodes,
      criticalDependencies,
      affectedRequirements
    };
  };

  // ==========================================
  // FETCH DEPENDENCY GRAPH
  // ==========================================

  const fetchDependencyGraph = useCallback(async () => {
    if (!projectId) {
      setError("Project ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/analysis/project/${projectId}/dependency-graph`
      );

      const graphData = response.data;

      if (!graphData.success) {
        throw new Error(
          graphData.message ||
          "Could not load dependency graph."
        );
      }

      const originalNodes = (graphData.nodes || []).map(
        (node) => ({
          ...node,
          data: {
            ...node.data
          }
        })
      );

      const originalEdges = (graphData.edges || []).map(
        (edge) => {
          const isCriticalPath = Boolean(
            edge.data?.isCriticalPath
          );

          const edgeColor = isCriticalPath
            ? "#EF4444"
            : "#A78BFA";

          return {
            ...edge,

            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: edgeColor
            },

            style: {
              ...(edge.style || {}),
              stroke: edge.style?.stroke || edgeColor,
              strokeWidth:
                edge.style?.strokeWidth ||
                (isCriticalPath ? 3 : 2)
            }
          };
        }
      );

      const intelligence = buildDependencyIntelligence(
        originalNodes,
        originalEdges
      );

      const backendIntelligence =
        graphData.intelligenceSummary || {};

      setNodes(intelligence.nodes);
      setEdges(originalEdges);

      setIntelligenceSummary({
        ...emptySummary,
        ...backendIntelligence
      });

      setSummary({
        totalRequirements:
          graphData.summary?.totalRequirements ??
          intelligence.nodes.length,

        confirmed:
          graphData.summary?.confirmed || 0,

        unclear:
          graphData.summary?.unclear || 0,

        conflicting:
          graphData.summary?.conflicting || 0,

        inferredDependencies:
          originalEdges.length,

        criticalDependencies:
          backendIntelligence.criticalDependencies ??
          intelligence.criticalDependencies,

        affectedRequirements:
          backendIntelligence.affectedRequirements ??
          intelligence.affectedRequirements
      });

      setSelectedNode(null);
      setShowCriticalOnly(false);

    } catch (err) {
      console.error(
        "Dependency graph loading error:",
        err
      );

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to load dependency graph.";

      setError(message);
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);

    } finally {
      setLoading(false);
    }
  }, [projectId, setNodes, setEdges]);

  useEffect(() => {
    fetchDependencyGraph();
  }, [fetchDependencyGraph]);

  // ==========================================
  // PDF EXPORT
  // ==========================================

  const handleExportPDF = async () => {
    if (!graphRef.current) {
      toast.error("Dependency graph is not available.");
      return;
    }

    try {
      setExporting(true);

      await exportDependencyReport({
        graphElement: graphRef.current,
        projectName: "BriefReady AI Project",
        summary: intelligenceSummary,
        nodes
      });

      toast.success(
        "Dependency intelligence report downloaded!"
      );

    } catch (err) {
      console.error("PDF export error:", err);

      toast.error(
        err.message || "Unable to export PDF report."
      );

    } finally {
      setExporting(false);
    }
  };

  // ==========================================
  // CRITICAL PATH FILTER
  // ==========================================

  const visibleNodes = showCriticalOnly
    ? nodes.filter(
        (node) =>
          node.data.isCriticalPath ||
          node.data.isCriticalDependency ||
          node.data.isInBlockedChain
      )
    : nodes;

  const visibleNodeIds = new Set(
    visibleNodes.map((node) => node.id)
  );

  const visibleEdges = showCriticalOnly
    ? edges.filter(
        (edge) =>
          visibleNodeIds.has(edge.source) &&
          visibleNodeIds.has(edge.target)
      )
    : edges;

  // ==========================================
  // NODE CLICK
  // ==========================================

  const handleNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const closeDetails = () => {
    setSelectedNode(null);
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101629]">
        <LoaderCircle
          size={38}
          className="animate-spin text-violet-400"
        />

        <h3 className="mt-5 text-lg font-bold text-white">
          Building dependency graph
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Calculating requirement relationships...
        </p>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-red-400/20 bg-[#101629] px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
          <AlertCircle size={28} className="text-red-400" />
        </div>

        <h3 className="mt-5 text-lg font-bold text-white">
          Could not load dependency graph
        </h3>

        <p className="mt-2 max-w-md text-sm text-slate-400">
          {error}
        </p>

        <button
          onClick={fetchDependencyGraph}
          className="mt-6 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  // ==========================================
  // EMPTY STATE
  // ==========================================

  if (nodes.length === 0) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101629] px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">
          <FileSearch size={32} className="text-violet-400" />
        </div>

        <h3 className="mt-5 text-xl font-bold text-white">
          No requirements available
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
          Run a project analysis first. Your extracted
          requirements will automatically appear here.
        </p>

        <button
          onClick={fetchDependencyGraph}
          className="mt-6 flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20"
        >
          <RefreshCw size={16} />
          Refresh graph
        </button>
      </div>
    );
  }

  // ==========================================
  // MAIN GRAPH
  // ==========================================

  return (
    <div className="dependency-page">

      {/* HEADER */}

      <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <GitBranch
              size={20}
              className="text-violet-400"
            />

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
              Requirement Intelligence
            </span>
          </div>

          <h1 className="text-2xl font-black text-white sm:text-3xl">
            Requirement Dependency Graph
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Explore dependencies, critical paths and downstream impact.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Download size={16} />
            )}

            {exporting ? "Generating PDF..." : "Export PDF"}
          </button>

          <button
            onClick={fetchDependencyGraph}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#151D33] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>
      </div>

      {/* BASIC STATISTICS */}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">

        <StatCard
          label="Requirements"
          value={summary.totalRequirements}
          icon={FileSearch}
          color="text-violet-400"
        />

        <StatCard
          label="Confirmed"
          value={summary.confirmed}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

        <StatCard
          label="Need clarity"
          value={summary.unclear}
          icon={Clock3}
          color="text-amber-400"
        />

        <StatCard
          label="Dependencies"
          value={summary.inferredDependencies}
          icon={GitBranch}
          color="text-cyan-400"
        />

        <StatCard
          label="Critical"
          value={summary.criticalDependencies}
          icon={ShieldAlert}
          color="text-red-400"
        />

        <StatCard
          label="Affected"
          value={summary.affectedRequirements}
          icon={ArrowUpRight}
          color="text-orange-400"
        />

      </div>

      {/* CRITICAL PATH INTELLIGENCE */}

      <section className="mb-6 rounded-2xl border border-violet-400/20 bg-[#101629] p-5">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Route size={20} className="text-violet-400" />

              <h2 className="text-lg font-bold text-white">
                Critical Path Intelligence
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400">
              Longest dependency chain and blocked requirement analysis.
            </p>
          </div>

          <span className="w-fit rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-300">
            Dependency analysis
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          <IntelligenceCard
            label="Critical path length"
            value={
              intelligenceSummary.hasCycles
                ? "N/A"
                : intelligenceSummary.criticalPathLength
            }
            description="Requirements in the longest chain"
            icon={Route}
            color="text-red-400"
          />

          <IntelligenceCard
            label="Critical path nodes"
            value={
              intelligenceSummary.hasCycles
                ? "N/A"
                : intelligenceSummary.criticalPathNodes
            }
            description="Nodes on a longest path"
            icon={Network}
            color="text-violet-400"
          />

          <IntelligenceCard
            label="Maximum depth"
            value={
              intelligenceSummary.hasCycles
                ? "N/A"
                : intelligenceSummary.maximumDependencyDepth
            }
            description="Deepest dependency level"
            icon={Layers3}
            color="text-cyan-400"
          />

          <IntelligenceCard
            label="Blocked chain"
            value={
              intelligenceSummary.blockedChainRequirements
            }
            description="Downstream affected requirements"
            icon={ShieldAlert}
            color="text-orange-400"
          />

        </div>

        {intelligenceSummary.hasCycles && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/25 bg-red-500/10 p-4">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-red-400"
            />

            <div>
              <p className="text-sm font-bold text-red-300">
                Circular dependency detected
              </p>

              <p className="mt-1 text-xs leading-5 text-red-200/70">
                One or more requirements form a dependency cycle.
                The longest dependency path cannot be calculated
                reliably until the cycle is resolved.
              </p>
            </div>
          </div>
        )}

        {!intelligenceSummary.hasCycles &&
          !intelligenceSummary.criticalPathAvailable && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
              <Info
                size={18}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <p className="text-xs leading-5 text-amber-200/80">
                A critical path is not currently available.
                Add dependency relationships between requirements
                to generate a meaningful path.
              </p>
            </div>
          )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">

          <div className="rounded-xl border border-red-400/10 bg-red-500/5 p-3">
            <p className="text-xs text-slate-400">
              Blocked / unresolved requirements
            </p>

            <p className="mt-2 text-xl font-black text-red-400">
              {intelligenceSummary.blockedRequirements}
            </p>
          </div>

          <div className="rounded-xl border border-orange-400/10 bg-orange-500/5 p-3">
            <p className="text-xs text-slate-400">
              Requirements in blocked chains
            </p>

            <p className="mt-2 text-xl font-black text-orange-400">
              {intelligenceSummary.blockedChainRequirements}
            </p>
          </div>

        </div>
      </section>

      {/* GRAPH LEGEND */}

      <div className="mb-4 flex flex-wrap gap-4 rounded-xl border border-white/10 bg-[#101629] p-4">
        <Legend color="bg-emerald-400" label="Confirmed" />
        <Legend color="bg-amber-400" label="Unclear / Suggested" />
        <Legend color="bg-red-400" label="Blocked / Conflicting" />
        <Legend color="bg-violet-400" label="Normal dependency" />
        <Legend color="bg-red-500" label="Critical path edge" />
      </div>

      {/* GRAPH CONTROLS */}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-sm font-bold text-white">
            Dependency network
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Select a requirement node to inspect its relationships.
          </p>
        </div>

        <button
          onClick={() =>
            setShowCriticalOnly((previous) => !previous)
          }
          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
            showCriticalOnly
              ? "border-red-400/40 bg-red-500/10 text-red-300"
              : "border-white/10 bg-[#151D33] text-slate-300 hover:border-violet-400/40 hover:text-white"
          }`}
        >
          <Filter size={15} />

          {showCriticalOnly
            ? "Show all requirements"
            : "Show critical requirements"}
        </button>

      </div>

      {/* GRAPH CANVAS */}

      <div
        ref={graphRef}
        className="dependency-canvas"
      >
        <div className="dependency-flow">
          <ReactFlow
            nodes={visibleNodes}
            edges={visibleEdges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            fitView
            fitViewOptions={{
              padding: 0.2
            }}
            minZoom={0.2}
            maxZoom={2}
            nodesDraggable
            nodesConnectable={false}
            elementsSelectable
            proOptions={{
              hideAttribution: true
            }}
          >
            <Background
              color="#64748b"
              gap={22}
              size={1}
            />

            <Controls />

            <MiniMap
              nodeColor={(node) => {
                if (node.data.isCriticalPath) {
                  return "#EF4444";
                }

                if (node.data.isCriticalDependency) {
                  return "#F97316";
                }

                if (node.data.status === "completed") {
                  return "#22C55E";
                }

                if (node.data.status === "blocked") {
                  return "#EF4444";
                }

                return "#F59E0B";
              }}
              maskColor="rgba(8, 11, 22, 0.75)"
            />
          </ReactFlow>
        </div>
      </div>

      {/* GRAPH INFORMATION */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          {visibleNodes.length} / {nodes.length} requirement nodes
        </span>

        <span>
          {visibleEdges.length} / {edges.length} dependency relationships
        </span>

        <span>
          {showCriticalOnly
            ? "Critical requirements filter enabled"
            : "Full dependency network"}
        </span>
      </div>

      {/* SELECTED REQUIREMENT DETAILS */}

      {selectedNode && (
        <div className="mt-6 rounded-2xl border border-violet-400/20 bg-[#101629] p-5">

          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
                Requirement intelligence
              </span>

              <h2 className="mt-2 text-xl font-bold text-white">
                {selectedNode.data.label}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {selectedNode.data.code}
              </p>
            </div>

            <button
              onClick={closeDetails}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close requirement details"
            >
              <X size={19} />
            </button>
          </div>

          <p className="mb-5 text-sm leading-7 text-slate-400">
            {selectedNode.data.description ||
              "No description available."}
          </p>

          <div className="mb-5 flex flex-wrap gap-2">

            {selectedNode.data.isCriticalPath && (
              <span className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300">
                <Route size={13} className="mr-1 inline" />
                Critical path
              </span>
            )}

            {selectedNode.data.isInBlockedChain && (
              <span className="rounded-lg border border-orange-400/20 bg-orange-500/10 px-3 py-2 text-xs font-bold text-orange-300">
                <ShieldAlert size={13} className="mr-1 inline" />
                Blocked chain
              </span>
            )}

            <span className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-300">
              Dependency depth: {selectedNode.data.dependencyDepth ?? "N/A"}
            </span>

          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-3">

            <div className="rounded-xl border border-cyan-400/10 bg-cyan-500/5 p-4">
              <div className="flex items-center gap-2 text-cyan-400">
                <ArrowDownLeft size={17} />

                <span className="text-xs font-semibold">
                  Upstream dependencies
                </span>
              </div>

              <p className="mt-2 text-2xl font-black text-white">
                {selectedNode.data.upstreamCount || 0}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Requirements this one depends on
              </p>
            </div>

            <div className="rounded-xl border border-violet-400/10 bg-violet-500/5 p-4">
              <div className="flex items-center gap-2 text-violet-400">
                <ArrowUpRight size={17} />

                <span className="text-xs font-semibold">
                  Downstream impact
                </span>
              </div>

              <p className="mt-2 text-2xl font-black text-white">
                {selectedNode.data.downstreamImpactCount ??
                  selectedNode.data.impactCount ??
                  0}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Downstream affected requirements
              </p>
            </div>

            <div className="rounded-xl border border-red-400/10 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 text-red-400">
                <ShieldAlert size={17} />

                <span className="text-xs font-semibold">
                  Critical status
                </span>
              </div>

              <p className="mt-2 text-lg font-black text-white">
                {selectedNode.data.isCriticalDependency
                  ? "Needs attention"
                  : "No critical issue"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Based on dependency intelligence
              </p>
            </div>

          </div>

          <div className="mb-5 rounded-xl border border-violet-400/15 bg-violet-500/5 p-4">
            <h3 className="mb-2 text-sm font-bold text-violet-300">
              Dependency explanation
            </h3>

            <p className="text-sm leading-6 text-slate-400">
              {selectedNode.data.dependencyExplanation ||
                "No dependency explanation available."}
            </p>
          </div>

          <DependencyList
            title="Upstream requirements"
            description="Requirements that should be addressed first."
            items={selectedNode.data.upstreamRequirements}
            color="text-cyan-400"
          />

          <DependencyList
            title="Downstream impact"
            description="Requirements that directly depend on this requirement."
            items={selectedNode.data.downstreamRequirements}
            color="text-violet-400"
          />

          <h3 className="mb-3 mt-6 text-sm font-bold text-white">
            Requirement information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            <DetailItem
              label="Category"
              value={selectedNode.data.type}
            />

            <DetailItem
              label="Original status"
              value={selectedNode.data.originalStatus}
            />

            <DetailItem
              label="Priority"
              value={selectedNode.data.priority}
            />

            <DetailItem
              label="Confidence"
              value={
                selectedNode.data.confidence == null
                  ? "Not available"
                  : `${Math.round(
                      selectedNode.data.confidence * 100
                    )}%`
              }
            />

            <DetailItem
              label="Implementation"
              value={selectedNode.data.implementationStatus}
            />

            <DetailItem
              label="Evidence"
              value={selectedNode.data.evidenceType}
            />

            <DetailItem
              label="Acceptance criteria"
              value={selectedNode.data.acceptanceCriteriaCount}
            />

            <DetailItem
              label="Test cases"
              value={selectedNode.data.testCasesCount}
            />

          </div>

          {selectedNode.data.isCriticalDependency && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/5 p-4">
              <AlertTriangle
                size={19}
                className="mt-0.5 shrink-0 text-red-400"
              />

              <p className="text-sm leading-6 text-red-300">
                This requirement belongs to a critical dependency
                or is blocked, missing, or conflicting. Review
                its prerequisites before relying on downstream
                requirements.
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#101629] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs text-slate-400">
          {label}
        </span>

        <Icon size={18} className={color} />
      </div>

      <p className="text-2xl font-black text-white">
        {value}
      </p>
    </div>
  );
}

// ==========================================
// INTELLIGENCE CARD
// ==========================================

function IntelligenceCard({
  label,
  value,
  description,
  icon: Icon,
  color
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#151D33] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-400">
          {label}
        </span>

        <Icon size={18} className={color} />
      </div>

      <p className="text-2xl font-black text-white">
        {value}
      </p>

      <p className="mt-2 text-[11px] leading-4 text-slate-500">
        {description}
      </p>
    </div>
  );
}

// ==========================================
// LEGEND
// ==========================================

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />

      <span className="text-xs text-slate-400">
        {label}
      </span>
    </div>
  );
}

// ==========================================
// DETAIL ITEM
// ==========================================

function DetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-white/5 bg-[#151D33] p-3">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold capitalize text-slate-200">
        {value ?? "Not available"}
      </p>
    </div>
  );
}

// ==========================================
// DEPENDENCY LIST
// ==========================================

function DependencyList({
  title,
  description,
  items = [],
  color
}) {
  return (
    <div className="mt-5">
      <h3 className={`text-sm font-bold ${color}`}>
        {title} ({items.length})
      </h3>

      <p className="mb-3 mt-1 text-xs text-slate-500">
        {description}
      </p>

      {items.length === 0 ? (
        <div className="rounded-xl border border-white/5 bg-[#151D33] p-4 text-sm text-slate-500">
          No direct relationships identified.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-white/5 bg-[#151D33] p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-xs font-bold text-violet-300">
                  {item.code || item.id}
                </p>

                <p className="mt-1 text-sm text-slate-300">
                  {item.label || "Untitled requirement"}
                </p>
              </div>

              <span
                className={`w-fit rounded-md px-2 py-1 text-xs font-semibold ${
                  item.status === "blocked"
                    ? "bg-red-500/10 text-red-400"
                    : item.status === "completed"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-amber-500/10 text-amber-400"
                }`}
              >
                {item.status || "pending"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
