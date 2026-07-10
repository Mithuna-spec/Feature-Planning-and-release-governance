const API_URL = "http://127.0.0.1:8000";

export async function getFeatureFlags(environmentId) {
  const response = await fetch(
    `${API_URL}/flags/environment/${environmentId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch feature flags");
  }

  return response.json();
}

export async function createFeatureFlag(flag) {
  const response = await fetch(`${API_URL}/flags/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(flag),
  });

  if (!response.ok) {
    throw new Error("Failed to create feature flag");
  }

  return response.json();
}

export async function updateFeatureFlag(key, flag) {
  const response = await fetch(`${API_URL}/flags/${key}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(flag),
  });

  if (!response.ok) {
    throw new Error("Failed to update feature flag");
  }

  return response.json();
}

export async function getFeatureFlag(key) {
  const response = await fetch(
    `${API_URL}/flags/${key}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch feature flag");
  }

  return response.json();
}