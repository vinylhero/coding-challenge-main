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

async function pasteValue(
  user: ReturnType<typeof userEvent.setup>,
  element: HTMLElement,
  value: string,
) {
  if (value === "") {
    return;
  }
  await user.click(element);
  await user.paste(value);
}

async function fillNaturalPerson(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<{
    email: string;
    postcode: string;
    fullName: string;
    dateOfBirth: string;
  }> = {},
) {
  const values = {
    email: "ada@example.com",
    postcode: "SW1A 1AA",
    fullName: "Ada Lovelace",
    dateOfBirth: "1815-12-10",
    ...overrides,
  };
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Email address" }),
    values.email,
  );
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Postcode" }),
    values.postcode,
  );
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Full name" }),
    values.fullName,
  );
  await pasteValue(
    user,
    screen.getByLabelText("Date of birth"),
    values.dateOfBirth,
  );
}

async function fillLegalEntity(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<{
    email: string;
    postcode: string;
    registeredName: string;
    companyRegistrationNumber: string;
  }> = {},
) {
  await choosePartyType(user, "Legal Entity");
  const values = {
    email: "ada@example.com",
    postcode: "SW1A 1AA",
    registeredName: "Acme Ltd",
    companyRegistrationNumber: "AB123456",
    ...overrides,
  };
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Email address" }),
    values.email,
  );
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Postcode" }),
    values.postcode,
  );
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Registered name" }),
    values.registeredName,
  );
  await pasteValue(
    user,
    screen.getByRole("textbox", { name: "Company registration number" }),
    values.companyRegistrationNumber,
  );
}

async function submitParty(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Create party" }));
}

function issueTexts(input: HTMLElement): string[] {
  const describedBy = input.getAttribute("aria-describedby");
  if (describedBy === null) {
    return [];
  }
  const error = describedBy
    .split(/\s+/)
    .filter((id) => id.length > 0)
    .map((id) => document.getElementById(id))
    .find((element): element is HTMLElement => element instanceof HTMLElement);
  if (error === undefined) {
    return [];
  }
  return Array.from(error.children, (child) => child.textContent);
}

function expectFieldMessage(input: HTMLElement, message: string) {
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription(message);
}

function expectSeparateFieldIssues(input: HTMLElement, messages: string[]) {
  expect(input).toBeInvalid();
  expect(issueTexts(input)).toEqual(messages);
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

  it("shows the email format message when the email field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { email: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Email address" }),
      "email must be a valid email address.",
    );
  });

  it("shows the max-length and format messages as separate issues on an over-long invalid email", async () => {
    const user = userEvent.setup();
    renderApp();
    const email = "a".repeat(255);
    await fillNaturalPerson(user, { email });
    await submitParty(user);

    expectSeparateFieldIssues(
      screen.getByRole("textbox", { name: "Email address" }),
      [
        "email must be at most 254 characters.",
        "email must be a valid email address.",
      ],
    );
  });

  it("shows only the max-length message for an over-long email that matches the format", async () => {
    const user = userEvent.setup();
    renderApp();
    const email = `${"a".repeat(250)}@b.co`;
    expect(email.length).toBeGreaterThan(254);
    expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    await fillNaturalPerson(user, { email });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Email address" }),
      "email must be at most 254 characters.",
    );
  });

  it("shows the postcode pattern message when the postcode field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { postcode: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Postcode" }),
      "postcode must be a valid UK postcode.",
    );
  });

  it("shows the max-length and pattern messages as separate issues on an over-long postcode", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { postcode: "SW1A 1AAA" });
    await submitParty(user);

    expectSeparateFieldIssues(screen.getByRole("textbox", { name: "Postcode" }), [
      "postcode must be at most 8 characters.",
      "postcode must be a valid UK postcode.",
    ]);
  });

  it("shows the postcode pattern message for NOPE", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { postcode: "NOPE" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Postcode" }),
      "postcode must be a valid UK postcode.",
    );
  });

  it("shows the full name required message when the field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { fullName: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Full name" }),
      "fullName is required.",
    );
  });

  it("accepts a full name that is a single space", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { fullName: " " });
    await submitParty(user);

    const fullName = screen.getByRole("textbox", { name: "Full name" });
    expect(fullName).toHaveValue(" ");
    expect(fullName).toBeValid();
    expect(screen.queryByText("fullName is required.")).not.toBeInTheDocument();
  });

  it("shows the full name max-length message when the name is longer than 140 characters", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { fullName: "a".repeat(141) });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Full name" }),
      "fullName must be at most 140 characters.",
    );
  });

  it("shows the date of birth required message when the field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { dateOfBirth: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByLabelText("Date of birth"),
      "dateOfBirth is required.",
    );
  });

  it("shows the past-date message when the date of birth is not in the past", async () => {
    const user = userEvent.setup();
    renderApp();
    const dateOfBirth = "2999-01-01";
    expect(Date.parse(dateOfBirth) >= Date.now()).toBe(true);
    await fillNaturalPerson(user, { dateOfBirth });
    await submitParty(user);

    expectFieldMessage(
      screen.getByLabelText("Date of birth"),
      "dateOfBirth must be in the past.",
    );
  });

  it("shows the registered name required message when the field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { registeredName: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Registered name" }),
      "registeredName is required.",
    );
  });

  it("shows the registered name max-length message when the name is longer than 160 characters", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { registeredName: "a".repeat(161) });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Registered name" }),
      "registeredName must be at most 160 characters.",
    );
  });

  it("shows the company registration number required message when the field is blank", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { companyRegistrationNumber: "" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Company registration number" }),
      "companyRegistrationNumber is required.",
    );
  });

  it("shows the company registration number message for ABC1234", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { companyRegistrationNumber: "ABC1234" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Company registration number" }),
      "companyRegistrationNumber must be 8 alphanumeric characters.",
    );
  });

  it("shows the company registration number message for ABC123456", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { companyRegistrationNumber: "ABC123456" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Company registration number" }),
      "companyRegistrationNumber must be 8 alphanumeric characters.",
    );
  });

  it("shows the company registration number message for ABCD123!", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillLegalEntity(user, { companyRegistrationNumber: "ABCD123!" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Company registration number" }),
      "companyRegistrationNumber must be 8 alphanumeric characters.",
    );
  });

  it("clears a field error when the corrected form is submitted", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { email: "" });
    await submitParty(user);

    const email = screen.getByRole("textbox", { name: "Email address" });
    expectFieldMessage(email, "email must be a valid email address.");

    await pasteValue(user, email, "ada@example.com");
    await submitParty(user);

    expect(email).toBeValid();
    expect(email).not.toHaveAccessibleDescription();
  });

  it("does not show inactive-type errors when hidden fields have values", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user);
    await choosePartyType(user, "Legal Entity");
    await pasteValue(
      user,
      screen.getByRole("textbox", { name: "Registered name" }),
      "Acme Ltd",
    );
    await pasteValue(
      user,
      screen.getByRole("textbox", { name: "Company registration number" }),
      "AB123456",
    );
    await choosePartyType(user, "Natural Person");
    await submitParty(user);

    expect(screen.getByRole("textbox", { name: "Email address" })).toBeValid();
    expect(screen.getByRole("textbox", { name: "Full name" })).toBeValid();
    expect(screen.getByLabelText("Date of birth")).toBeValid();
    expect(
      screen.queryByText("registeredName must not be set for a Natural Person."),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        "companyRegistrationNumber must not be set for a Natural Person.",
      ),
    ).not.toBeInTheDocument();
  });

  it("lists blank email and postcode in the summary alert, focuses the alert, and follows a link to that input", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await submitParty(user);

    const alert = screen.getByRole("alert", { name: "There is a problem" });
    const partyType = screen.getByRole("combobox", { name: "Party type" });
    const form = partyType.closest("form");
    expect(form).not.toBeNull();
    expect(form).toContainElement(alert);
    expect(
      alert.compareDocumentPosition(partyType) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(alert).toHaveAttribute("tabindex", "-1");
    expect(alert).toHaveFocus();

    const emailLink = screen.getByRole("link", {
      name: "email must be a valid email address.",
    });
    const postcodeLink = screen.getByRole("link", {
      name: "postcode must be a valid UK postcode.",
    });
    expect(alert).toContainElement(emailLink);
    expect(alert).toContainElement(postcodeLink);
    expect(emailLink).toHaveAttribute("href", "#email");
    expect(postcodeLink).toHaveAttribute("href", "#postcode");

    const email = screen.getByRole("textbox", { name: "Email address" });
    const postcode = screen.getByRole("textbox", { name: "Postcode" });
    expect(email).toHaveAttribute("id", "email");
    expect(postcode).toHaveAttribute("id", "postcode");
    expectFieldMessage(email, "email must be a valid email address.");
    expectFieldMessage(postcode, "postcode must be a valid UK postcode.");

    await user.click(postcodeLink);
    expect(postcode).toHaveFocus();
  });

  it("lists two issues on one field as two links to that field", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { postcode: "SW1A 1AAA" });
    await submitParty(user);

    const lengthLink = screen.getByRole("link", {
      name: "postcode must be at most 8 characters.",
    });
    const patternLink = screen.getByRole("link", {
      name: "postcode must be a valid UK postcode.",
    });
    expect(lengthLink).toHaveAttribute("href", "#postcode");
    expect(patternLink).toHaveAttribute("href", "#postcode");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("alert", { name: "There is a problem" })).toHaveFocus();
  });

  it("removes the summary alert when a corrected form is submitted", async () => {
    const user = userEvent.setup();
    renderApp();
    await submitParty(user);
    expect(
      screen.getByRole("alert", { name: "There is a problem" }),
    ).toBeInTheDocument();

    await fillNaturalPerson(user);
    await submitParty(user);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeValid();
    expect(screen.getByRole("textbox", { name: "Postcode" })).toBeValid();
  });

  it("replaces the summary alert with the new issues on a later invalid submit", async () => {
    const user = userEvent.setup();
    renderApp();
    await submitParty(user);
    expect(
      screen.getByRole("link", { name: "email must be a valid email address." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "fullName is required." }),
    ).toBeInTheDocument();

    await fillNaturalPerson(user, { postcode: "NOPE" });
    await submitParty(user);

    expect(
      screen.queryByRole("link", { name: "email must be a valid email address." }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "fullName is required." }),
    ).not.toBeInTheDocument();
    const postcodeLink = screen.getByRole("link", {
      name: "postcode must be a valid UK postcode.",
    });
    expect(postcodeLink).toHaveAttribute("href", "#postcode");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("alert", { name: "There is a problem" })).toHaveFocus();
    expectFieldMessage(
      screen.getByRole("textbox", { name: "Postcode" }),
      "postcode must be a valid UK postcode.",
    );
  });
});
