const API_BASE =
  window.location.protocol === "file:" || window.location.port === "5500"
    ? "http://localhost:3000/api"
    : "/api";

async function apiRequest(path, options) {
  const response = await fetch(API_BASE + path, options);
  const data = await response.json().catch(function () {
    return {};
  });
  if (!response.ok) {
    throw new Error(data.error || "Request failed (" + response.status + ")");
  }
  return data;
}
