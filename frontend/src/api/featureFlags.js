const API_URL = "http://127.0.0.1:8000";

export async function getFeatureFlags() {
  const response = await fetch(`${API_URL}/flags/`);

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

  const data = await response.json();

  console.log("Status:", response.status);
  console.log("Response:", data);

  if (!response.ok) {
    throw new Error(JSON.stringify(data));
  }

  return JSON.parse(text);
}