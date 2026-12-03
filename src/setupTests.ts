import "@testing-library/jest-dom/vitest";

// jsdom does not implement layout APIs that Mantine's select uses to open
// and move the highlighted option.
globalThis.ResizeObserver = class ResizeObserver {
  observe(): void {
    // No layout to observe in jsdom.
  }

  unobserve(): void {
    // No layout to observe in jsdom.
  }

  disconnect(): void {
    // No layout to observe in jsdom.
  }
};

Element.prototype.scrollIntoView = () => {
  // No layout to scroll in jsdom.
};

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});
import { afterAll, afterEach, beforeAll } from "vitest";
import { cleanup } from "@testing-library/react";
import { notifications } from "@mantine/notifications";
import { server } from "./mocks/server";
import { client } from "./generated/client.gen";

// The generated client uses a relative baseUrl ("/api"), which the browser
// resolves against the page origin. Node's fetch needs an absolute URL, so give
// it one here — MSW matches on the path, so the host is irrelevant.
client.setConfig({ baseUrl: "http://localhost/api" });

// vite.config.ts doesn't set test.globals, so RTL's automatic per-test cleanup
// is never installed. Register it centrally here so the DOM is torn down between
// tests and multi-render test files don't accumulate stale nodes.
afterEach(() => {
  cleanup();
  notifications.clean();
});

// Start the mock backend once, reset any per-test handler overrides between
// tests, and tear down at the end. Unhandled requests error so a missing mock
// is obvious rather than silently hitting the network.
beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});
