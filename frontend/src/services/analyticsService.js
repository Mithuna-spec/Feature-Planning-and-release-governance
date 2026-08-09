import api from "./api";

/**
 * Fetch analytics evaluations data for a specific feature flag.
 */
export async function getFlagAnalytics(flagId) {
  const response = await api.get(`/analytics/flag/${flagId}`);
  return response.data;
}
