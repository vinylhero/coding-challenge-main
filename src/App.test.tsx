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

  it("fills every Natural Person field and does not show Legal Entity fields", async () => {
    const user = userEvent.setup();
    renderApp();

    const email = screen.getByRole("textbox", { name: "Email address" });
    const postcode = screen.getByRole("textbox", { name: "Postcode" });
    const fullName = screen.getByRole("textbox", { name: "Full name" });
    // type="date" has no implicit ARIA role, so the accessible name comes from the label.
    const dateOfBirth = screen.getByLabelText("Date of birth");

    expect(screen.getByText("Email address")).toBeVisible();
    expect(screen.getByText("Postcode")).toBeVisible();
    expect(screen.getByText("Full name")).toBeVisible();
    expect(screen.getByText("Date of birth")).toBeVisible();
    expect(dateOfBirth).toHaveAttribute("type", "date");
    expect(
      screen.getByRole("button", { name: "Create party" }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("textbox", { name: /registered name/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: /company registration number/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/registered name/i)).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(/company registration number/i),
    ).not.toBeInTheDocument();

    await user.type(email, "ada@example.com");
    await user.type(postcode, "SW1A 1AA");
    await user.type(fullName, "Ada Lovelace");
    await user.type(dateOfBirth, "1815-12-10");

    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(fullName).toHaveValue("Ada Lovelace");
    expect(dateOfBirth).toHaveValue("1815-12-10");

    await user.click(screen.getByRole("button", { name: "Create party" }));

    expect(
      screen.getByRole("heading", { name: "Create party" }),
    ).toBeInTheDocument();
    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(fullName).toHaveValue("Ada Lovelace");
    expect(dateOfBirth).toHaveValue("1815-12-10");
  });
});
