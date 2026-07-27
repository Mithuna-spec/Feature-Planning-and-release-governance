import api from "./api";

/**
 * Service for fetching targeting summary data for a feature flag.
 */
export async function getSummary(flagId) {
  if (!flagId) {
    throw new Error("Flag ID is required to fetch targeting summary");
  }
  const response = await api.get(`/targeting-rules/flags/${flagId}/summary`);
  return response.data;
}

const targetingSummaryService = {
  getSummary,
};

export default targetingSummaryService;
