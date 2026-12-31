
import api from "./api";

// ==========================================
// UPDATE SCOPE REVIEW STATUS
// ==========================================

export const updateScopeStatus = async (
  analysisId,
  scopeCode,
  scopeStatus,
  reviewNote = ""
) => {
  try {
    const response = await api.patch(
      `/scope/${analysisId}/${encodeURIComponent(scopeCode)}`,
      {
        scopeStatus,
        reviewNote
      }
    );

    return response.data;

  } catch (error) {
    console.error(
      "Update scope status error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
