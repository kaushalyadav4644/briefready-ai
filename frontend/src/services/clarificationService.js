
import api from "./api";

// Save or update a clarification answer
export const saveClarificationAnswer = async (
  analysisId,
  question,
  answer
) => {
  const response = await api.patch(
    `/clarifications/${analysisId}/answer`,
    {
      question,
      answer
    }
  );

  return response.data;
};
