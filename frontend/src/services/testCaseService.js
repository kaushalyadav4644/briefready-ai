
import api from "./api";

// ==========================================
// REVIEW TEST CASE
// ==========================================

export const reviewTestCase = async (
  analysisId,
  requirementCode,
  testCaseCode,
  status,
  reviewNote = ""
) => {
  try {
    const response = await api.patch(
      `/test-cases/${analysisId}/${encodeURIComponent(requirementCode)}/${encodeURIComponent(testCaseCode)}/review`,
      {
        status,
        reviewNote
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Review test case error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// ==========================================
// UPDATE TEST EXECUTION
// ==========================================

export const updateTestExecution = async (
  analysisId,
  requirementCode,
  testCaseCode,
  executionStatus,
  reviewNote
) => {
  try {
    const response = await api.patch(
      `/test-cases/${analysisId}/${encodeURIComponent(requirementCode)}/${encodeURIComponent(testCaseCode)}/execution`,
      {
        executionStatus,
        reviewNote
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Update test execution error:",
      error.response?.data || error.message
    );

    throw error;
  }
};
