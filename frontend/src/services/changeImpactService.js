
import api from "./api";

// Generate and save a change impact report
export const createChangeImpactReport = async (
  analysisId,
  requirementCode,
  updatedDescription
) => {
  const response = await api.post(
    `/change-impact/${analysisId}`,
    {
      requirementCode,
      updatedDescription
    }
  );

  return response.data;
};

// Get all saved change impact reports
export const getChangeImpactReports = async (analysisId) => {
  const response = await api.get(
    `/change-impact/${analysisId}`
  );

  return response.data;
};
