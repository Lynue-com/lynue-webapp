export function normalizeBackendUrl(value: string): string {
  const trimmed = value.trim();
  const hasProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed);
  const isLoopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(
    trimmed,
  );
  const url = new URL(
    hasProtocol ? trimmed : `${isLoopback ? "http" : "https"}://${trimmed}`,
  );

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("API_URL must use HTTP or HTTPS.");
  }

  return url.toString().replace(/\/+$/, "");
}
