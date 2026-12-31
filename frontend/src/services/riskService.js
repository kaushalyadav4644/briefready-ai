
import api from "./api";

// ==========================================
// UPDATE RISK STATUS
// PATCH /api/risks/:analysisId/:riskCode/status
// ==========================================

export const updateRiskStatus = async (
  analysisId,
  riskCode,
  status,
  reviewNote = ""
) => {
  try {
    const response = await api.patch(
      `/risks/${analysisId}/${encodeURIComponent(riskCode)}/status`,
      {
        status,
        reviewNote
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Update risk status error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
