import { handleApiRequest } from "../../server.js";

export async function handler(event) {
  try {
    const result = await handleApiRequest({
      method: event.httpMethod,
      pathname: resolveApiPath(event),
      body: event.body || ""
    });

    return jsonResponse(result?.status || 404, result?.body || { error: "API route not found" });
  } catch (error) {
    console.error(error);
    return jsonResponse(500, { error: error.message || "Unexpected server error" });
  }
}

function resolveApiPath(event) {
  const directPath = event.path || "";
  if (directPath.startsWith("/api/")) return directPath;

  const functionPrefix = "/.netlify/functions/api";
  if (directPath === functionPrefix) return "/api";
  if (directPath.startsWith(`${functionPrefix}/`)) {
    return `/api/${directPath.slice(functionPrefix.length + 1)}`;
  }

  if (event.rawUrl) {
    try {
      const url = new URL(event.rawUrl);
      if (url.pathname.startsWith("/api/")) return url.pathname;
    } catch {
      // Fall back to the event path.
    }
  }

  return directPath;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    },
    body: JSON.stringify(payload)
  };
}

