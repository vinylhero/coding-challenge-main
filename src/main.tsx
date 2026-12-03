import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import App from "./App.tsx";
import { theme } from "./theme.ts";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./index.css";

async function enableMocking() {
  const { worker } = await import("./mocks/browser.ts");
  return worker.start({ onUnhandledRequest: "bypass" });
}

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element #root is missing.");
}

enableMocking()
  .then(() => {
    createRoot(root).render(
      <StrictMode>
        <MantineProvider theme={theme}>
          <Notifications position="top-right" />
          <App />
        </MantineProvider>
      </StrictMode>,
    );
  })
  .catch((error: unknown) => {
    console.error(error);
  });
