
import api from "./api";

export const analyzeProject = async (data) => {
  const response = await api.post("/analysis", data);
  return response.data;
};

export const getAnalysis = async (id) => {
  const response = await api.get(`/analysis/${id}`);
  return response.data;
};

export const getProjectAnalysisHistory = async (projectId) => {
  const response = await api.get(`/analysis/project/${projectId}/history`);
  return response.data;
};
