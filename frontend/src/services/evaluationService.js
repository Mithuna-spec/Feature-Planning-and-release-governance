import api from "./api";

/**
 * Evaluate a feature flag for a user.
 */
export async function evaluateFlag(evaluationData) {
  const response = await api.post("/evaluate/", evaluationData);
  return response.data;
}
