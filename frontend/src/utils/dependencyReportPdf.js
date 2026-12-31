
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export async function exportDependencyReport({
  graphElement,
  projectName = "BriefReady AI Project",
  summary = {},
  nodes = []
}) {
  if (!graphElement) {
    throw new Error("Dependency graph element not found.");
  }

  const pdf = new jsPDF("landscape", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Report heading
  pdf.setFillColor(8, 11, 22);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  pdf.setTextColor(139, 92, 246);
  pdf.setFontSize(22);
  pdf.text("BriefReady AI", 15, 20);

  pdf.setTextColor(248, 250, 252);
  pdf.setFontSize(16);
  pdf.text("Dependency Intelligence Report", 15, 32);

  pdf.setFontSize(10);
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Project: ${projectName}`, 15, 42);
  pdf.text(`Generated: ${new Date().toLocaleString()}`, 15, 49);

  // Summary statistics
  const stats = [
    ["Critical Path Length", summary.criticalPathLength ?? 0],
    ["Critical Requirements", summary.criticalPathNodes ?? 0],
    ["Maximum Dependency Depth", summary.maximumDependencyDepth ?? 0],
    ["Blocked Requirements", summary.blockedRequirements ?? 0],
    ["Blocked Chain Requirements", summary.blockedChainRequirements ?? 0],
    ["Affected Requirements", summary.affectedRequirements ?? 0]
  ];

  let x = 15;
  let y = 65;

  stats.forEach(([label, value], index) => {
    pdf.setFillColor(21, 29, 51);
    pdf.roundedRect(x, y, 82, 24, 3, 3, "F");

    pdf.setTextColor(148, 163, 184);
    pdf.setFontSize(8);
    pdf.text(String(label), x + 5, y + 8);

    pdf.setTextColor(248, 250, 252);
    pdf.setFontSize(16);
    pdf.text(String(value), x + 5, y + 18);

    x += 88;

    if (index === 2) {
      x = 15;
      y = 96;
    }
  });

  // Capture dependency graph
  const canvas = await html2canvas(graphElement, {
    backgroundColor: "#080B16",
    scale: 1.5,
    useCORS: true
  });

  const image = canvas.toDataURL("image/png");
  const imageWidth = pageWidth - 30;
  const imageHeight = (canvas.height * imageWidth) / canvas.width;

  pdf.addPage();

  pdf.setFillColor(8, 11, 22);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  pdf.setTextColor(248, 250, 252);
  pdf.setFontSize(16);
  pdf.text("Dependency Graph", 15, 15);

  pdf.addImage(
    image,
    "PNG",
    15,
    22,
    imageWidth,
    Math.min(imageHeight, pageHeight - 35)
  );

  // Requirement details
  pdf.addPage();

  pdf.setFillColor(8, 11, 22);
  pdf.rect(0, 0, pageWidth, pageHeight, "F");

  pdf.setTextColor(248, 250, 252);
  pdf.setFontSize(16);
  pdf.text("Requirement Intelligence", 15, 18);

  let positionY = 30;

  nodes.forEach((node, index) => {
    if (positionY > pageHeight - 25) {
      pdf.addPage();
      pdf.setFillColor(8, 11, 22);
      pdf.rect(0, 0, pageWidth, pageHeight, "F");
      positionY = 20;
    }

    const data = node.data || {};

    pdf.setTextColor(139, 92, 246);
    pdf.setFontSize(10);
    pdf.text(
      `${index + 1}. ${data.title || node.id || "Requirement"}`,
      15,
      positionY
    );

    pdf.setTextColor(203, 213, 225);
    pdf.setFontSize(8);

    const details = [
      `Status: ${data.status || "Unknown"}`,
      `Critical Path: ${data.isCriticalPath ? "Yes" : "No"}`,
      `Blocked Chain: ${data.isInBlockedChain ? "Yes" : "No"}`,
      `Dependency Depth: ${data.dependencyDepth ?? "N/A"}`
    ];

    pdf.text(details.join("  |  "), 20, positionY + 7);

    positionY += 17;
  });

  pdf.save("BriefReady-Dependency-Report.pdf");
}
