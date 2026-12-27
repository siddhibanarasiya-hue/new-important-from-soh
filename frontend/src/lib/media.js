const BASE = process.env.REACT_APP_BACKEND_URL;

export const mediaSrc = (url) => (url && url.startsWith("/api/") ? `${BASE}${url}` : url || "");
