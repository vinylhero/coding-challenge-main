import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { Provider } from "react-redux";
import App from "./components/App.tsx";
import { createAppStore } from "./store.ts";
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

const store = createAppStore();

enableMocking()
  .then(() => {
    createRoot(root).render(
      <StrictMode>
        <Provider store={store}>
          <MantineProvider theme={theme}>
            <Notifications position="top-right" />
            <App />
          </MantineProvider>
        </Provider>
      </StrictMode>,
    );
  })
  .catch((error: unknown) => {
    console.error(error);
  });
