
import api from "./api";

// ==========================================
// GET PROJECT BRIEF
// ==========================================

export const getProjectBrief = async (analysisId) => {
  try {
    const response = await api.get(
      `/briefs/${analysisId}`
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get project brief error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
