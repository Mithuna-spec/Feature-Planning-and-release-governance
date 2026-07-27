import api from "./api";

/**
 * Fetch all environment overrides for a feature flag.
 */
export async function getOverrides(flagId) {
  const response = await api.get(`/feature-flag-overrides/flag/${flagId}`);
  return response.data;
}

/**
 * Create a new environment override.
 */
export async function createOverride(override) {
  const response = await api.post("/feature-flag-overrides/", override);
  return response.data;
}

/**
 * Update an existing environment override.
 */
export async function updateOverride(overrideId, override) {
  const response = await api.put(`/feature-flag-overrides/${overrideId}`, override);
  return response.data;
}

/**
 * Delete an environment override.
 */
export async function deleteOverride(overrideId) {
  const response = await api.delete(`/feature-flag-overrides/${overrideId}`);
  return response.data;
}
