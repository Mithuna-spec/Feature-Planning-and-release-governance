import api from "./api";

/**
 * Fetch all feature flags for a specific environment.
 */
export async function getFeatureFlags(environmentId) {
  const response = await api.get(`/flags/environment/${environmentId}`);
  return response.data;
}

/**
 * Create a new feature flag.
 */
export async function createFeatureFlag(flag) {
  const response = await api.post("/flags/", flag);
  return response.data;
}

/**
 * Update an existing feature flag.
 */
export async function updateFeatureFlag(key, flag) {
  const response = await api.put(`/flags/${key}`, flag);
  return response.data;
}

/**
 * Fetch details of a feature flag by its key.
 */
export async function getFeatureFlag(key) {
  const response = await api.get(`/flags/${key}`);
  return response.data;
}