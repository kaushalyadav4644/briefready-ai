
import api from "./api";

// Resolve a detected conflict
export const resolveConflict = async (
  analysisId,
  conflictCode,
  resolutionNote
) => {
  const response = await api.patch(
    `/conflicts/${analysisId}/${encodeURIComponent(conflictCode)}/resolve`,
    {
      resolutionNote
    }
  );

  return response.data;
};
