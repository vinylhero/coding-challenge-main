import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MantineProvider } from "@mantine/core";
import App from "./App.tsx";
import { theme } from "./theme.ts";

function renderApp() {
  render(
    <MantineProvider theme={theme}>
      <App />
    </MantineProvider>,
  );
}

describe("App", () => {
  it("renders the 'Create party' heading", () => {
    renderApp();
    expect(
      screen.getByRole("heading", { name: "Create party" }),
    ).toBeInTheDocument();
  });

  it("selects Natural Person by default and changes to Legal Entity from the keyboard", async () => {
    const user = userEvent.setup();
    renderApp();

    const partyType = screen.getByRole("combobox", { name: "Party type" });
    expect(partyType).toHaveValue("Natural Person");
    expect(screen.getByText("Party type")).toBeVisible();

    partyType.focus();
    await user.keyboard("{ArrowDown}");

    const options = screen.getAllByRole("option", { hidden: true });
    expect(options.map((option) => option.textContent)).toEqual([
      "Natural Person",
      "Legal Entity",
    ]);

    await user.keyboard("{ArrowDown}{Enter}");
    expect(partyType).toHaveValue("Legal Entity");
  });
});
