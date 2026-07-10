const API = "http://127.0.0.1:8000";

export async function getUserRules(flagId) {
    const response = await fetch(
        `${API}/targeting-rules/flags/${flagId}/users`
    );

    return await response.json();
}

export async function addUserRule(flagId, rule) {
    const response = await fetch(
        `${API}/targeting-rules/flags/${flagId}/users`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(rule),
        }
    );

    return await response.json();
}

export async function deleteRule(ruleId) {
    await fetch(
        `${API}/targeting-rules/${ruleId}`,
        {
            method: "DELETE",
        }
    );
}
