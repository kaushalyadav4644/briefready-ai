
import api from "./api";

export const updateImplementationStatus = async (
  analysisId,
  requirementCode,
  implementationStatus,
  implementationNote = ""
) => {
  try {
    const response = await api.patch(
      `/implementation/${encodeURIComponent(analysisId)}/${encodeURIComponent(requirementCode)}`,
      {
        implementationStatus,
        implementationNote
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Update implementation status error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
