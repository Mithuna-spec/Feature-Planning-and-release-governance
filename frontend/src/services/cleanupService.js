import api from "./api";

/**
 * Fetch all unreviewed cleanup candidates.
 */
export async function getCleanupSuggestions() {
  const response = await api.get("/cleanup/suggestions");
  return response.data;
}

/**
 * Trigger a cleanup scan.
 */
export async function scanCleanup() {
  const response = await api.post("/cleanup/scan");
  return response.data;
}

/**
 * Mark a cleanup suggestion as reviewed.
 */
export async function markReviewed(candidateId) {
  const response = await api.post(`/cleanup/${candidateId}/review`);
  return response.data;
}

const cleanupService = {
  getCleanupSuggestions,
  scanCleanup,
  markReviewed,
};

export default cleanupService;
