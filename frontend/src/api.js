const API = "/api";

async function request(path, { body, signal } = {}) {
  let response;

  try {
    response = await fetch(API + path, {
      method: body === undefined ? "GET" : "POST",

      headers:
        body === undefined
          ? {}
          : { "Content-Type": "application/json" },

      body:
        body === undefined
          ? undefined
          : JSON.stringify(body),

      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Cannot reach the backend. Check that FastAPI is running on port 8000."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;

    const message = Array.isArray(detail)
      ? detail
          .map((item) => item.msg || "Invalid input")
          .join("; ")
      : typeof detail === "string"
        ? detail
        : "Backend request failed.";

    throw new Error(
      message + " (HTTP " + response.status + ")"
    );
  }

  if (data === null) {
    throw new Error(
      "The backend did not return valid JSON."
    );
  }

  return data;
}

export const api = {
  health: (signal) =>
    request("/health", { signal }),

  simulate: (scenario) =>
    request("/simulate", {
      body: { scenario },
    }),

  compare: (scenario_a, scenario_b) =>
    request("/compare", {
      body: { scenario_a, scenario_b },
    }),

  multiAgent: (scenario) =>
    request("/multi-agent", {
      body: { scenario },
    }),

  evidence: (query, top_k) =>
    request("/evidence", {
      body: { query, top_k },
    }),

  history: (signal) =>
    request("/history?limit=50", { signal }),

  historyDetail: (id) =>
    request("/history/" + encodeURIComponent(id)),
};