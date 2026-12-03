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

async function choosePartyType(
  user: ReturnType<typeof userEvent.setup>,
  name: "Natural Person" | "Legal Entity",
) {
  const partyType = screen.getByRole("combobox", { name: "Party type" });
  partyType.focus();
  await user.keyboard("{ArrowDown}");
  await user.keyboard(
    name === "Legal Entity" ? "{ArrowDown}{Enter}" : "{ArrowUp}{Enter}",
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

  it("shows only the Legal Entity fields after switching party type", async () => {
    const user = userEvent.setup();
    renderApp();

    await choosePartyType(user, "Legal Entity");

    const email = screen.getByRole("textbox", { name: "Email address" });
    const postcode = screen.getByRole("textbox", { name: "Postcode" });
    const registeredName = screen.getByRole("textbox", {
      name: "Registered name",
    });
    const companyRegistrationNumber = screen.getByRole("textbox", {
      name: "Company registration number",
    });

    expect(screen.getByText("Email address")).toBeVisible();
    expect(screen.getByText("Postcode")).toBeVisible();
    expect(screen.getByText("Registered name")).toBeVisible();
    expect(screen.getByText("Company registration number")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Create party" }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();

    await user.type(email, "ada@example.com");
    await user.type(postcode, "SW1A 1AA");
    await user.type(registeredName, "Acme Ltd");
    await user.type(companyRegistrationNumber, "AB123456");

    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(registeredName).toHaveValue("Acme Ltd");
    expect(companyRegistrationNumber).toHaveValue("AB123456");

    await user.click(screen.getByRole("button", { name: "Create party" }));

    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(registeredName).toHaveValue("Acme Ltd");
    expect(companyRegistrationNumber).toHaveValue("AB123456");
    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
  });

  it("restores values left behind when switching party type and back", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "ada@example.com",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Postcode" }),
      "SW1A 1AA",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Full name" }),
      "Ada Lovelace",
    );
    await user.type(screen.getByLabelText("Date of birth"), "1815-12-10");

    await choosePartyType(user, "Legal Entity");

    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue(
      "SW1A 1AA",
    );

    await user.type(
      screen.getByRole("textbox", { name: "Registered name" }),
      "Acme Ltd",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Company registration number" }),
      "AB123456",
    );

    await choosePartyType(user, "Natural Person");

    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1815-12-10");
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue(
      "SW1A 1AA",
    );
    expect(
      screen.queryByRole("textbox", { name: "Registered name" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: "Company registration number" }),
    ).not.toBeInTheDocument();

    await choosePartyType(user, "Legal Entity");

    expect(
      screen.getByRole("textbox", { name: "Registered name" }),
    ).toHaveValue("Acme Ltd");
    expect(
      screen.getByRole("textbox", { name: "Company registration number" }),
    ).toHaveValue("AB123456");
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue(
      "SW1A 1AA",
    );
    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
  });
});
