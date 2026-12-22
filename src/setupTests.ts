import "@testing-library/jest-dom";
import { afterEach, beforeEach, vi } from "vitest";

// The rate chart loads by itself, so no test may reach the network for it.
// Its request never answers: a test that needs chart data stubs its own fetch.
beforeEach(() => {
  vi.stubGlobal("fetch", (url: unknown) =>
    String(url).includes("..?from=")
      ? new Promise(() => {})
      : Promise.reject(new Error(`Unmocked request in a test: ${url}`))
  );
});

afterEach(() => localStorage.clear());
