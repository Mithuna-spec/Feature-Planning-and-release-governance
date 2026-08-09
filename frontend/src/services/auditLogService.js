import api from "./api";

/**
 * Fetch all audit logs from backend with optional filters and pagination.
 */
export async function getAllAuditLogs(params = {}) {
  const response = await api.get("/audit-logs", { params });
  return response.data;
}

/**
 * Fetch audit logs by specific feature flag ID from backend with optional parameters.
 */
export async function getAuditLogsByFlag(flagId, params = {}) {
  const response = await api.get("/audit-logs", {
    params: { ...params, flag_id: flagId },
  });
  return response.data;
}
