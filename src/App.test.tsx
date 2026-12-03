import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import App from "./App.tsx";
import { theme } from "./theme.ts";

describe("App", () => {
  it("renders the 'Create party' heading", () => {
    render(
      <MantineProvider theme={theme}>
        <App />
      </MantineProvider>,
    );
    expect(
      screen.getByRole("heading", { name: "Create party" }),
    ).toBeInTheDocument();
  });
});
