import api from "./api";

export async function getUserRules(flagId) {
  const response = await api.get(`/targeting-rules/flags/${flagId}/users`);
  return response.data;
}

export async function addUserRule(flagId, rule) {
  const response = await api.post(`/targeting-rules/flags/${flagId}/users`, rule);
  return response.data;
}

export async function bulkAddUsers(flagId, userIds) {
  const response = await api.post(`/targeting-rules/flags/${flagId}/users/bulk`, {
    user_ids: userIds,
  });
  return response.data;
}

export async function deleteUserRule(flagId, userId) {
  const response = await api.delete(`/targeting-rules/flags/${flagId}/users/${userId}`);
  return response.data;
}

export async function getGroupRules(flagId) {
  const response = await api.get(`/targeting-rules/flags/${flagId}/groups`);
  return response.data;
}

export async function addGroupRule(flagId, rule) {
  const response = await api.post(`/targeting-rules/flags/${flagId}/groups`, rule);
  return response.data;
}

export async function deleteGroupRule(flagId, groupName) {
  const response = await api.delete(`/targeting-rules/flags/${flagId}/groups/${groupName}`);
  return response.data;
}

export async function deleteRule(ruleId) {
  const response = await api.delete(`/targeting-rules/${ruleId}`);
  return response.data;
}
