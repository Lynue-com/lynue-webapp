import { describe, expect, it } from "vitest";
import { normalizeBackendUrl } from "./backend-url";

describe("normalizeBackendUrl", () => {
  it("uses HTTPS for a bare production hostname", () => {
    expect(normalizeBackendUrl("backend.example.com")).toBe(
      "https://backend.example.com",
    );
  });

  it("keeps local API hosts on HTTP", () => {
    expect(normalizeBackendUrl("localhost:8080/")).toBe(
      "http://localhost:8080",
    );
  });

  it("preserves an explicit HTTP or HTTPS URL", () => {
    expect(normalizeBackendUrl("https://backend.example.com/")).toBe(
      "https://backend.example.com",
    );
  });

  it("rejects non-HTTP protocols", () => {
    expect(() => normalizeBackendUrl("ftp://backend.example.com")).toThrow(
      "API_URL must use HTTP or HTTPS.",
    );
  });
});
