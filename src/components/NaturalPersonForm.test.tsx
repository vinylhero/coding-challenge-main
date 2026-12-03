import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server.ts";
import {
  assertRecord,
  expectFieldMessage,
  expectSeparateFieldIssues,
  fillNaturalPerson,
  parseUnknownJson,
  pasteValue,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

describe("NaturalPersonForm", () => {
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
    expect(dateOfBirth).toHaveAttribute("min", "1900-01-01");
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
    await user.type(dateOfBirth, "1900-01-01");

    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(fullName).toHaveValue("Ada Lovelace");
    expect(dateOfBirth).toHaveValue("1900-01-01");

    await submitParty(user);

    expect(
      screen.getByRole("heading", { name: "Create party" }),
    ).toBeInTheDocument();
    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(fullName).toHaveValue("Ada Lovelace");
    expect(dateOfBirth).toHaveValue("1900-01-01");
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

  it("shows the after-1900 message when the date of birth is 1899-12-31", async () => {
    const user = userEvent.setup();
    renderApp();
    await fillNaturalPerson(user, { dateOfBirth: "1899-12-31" });
    await submitParty(user);

    expectFieldMessage(
      screen.getByLabelText("Date of birth"),
      "dateOfBirth must be after 1900.",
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

  it("clears that field's messages when the invalid input is touched", async () => {
    const user = userEvent.setup();
    renderApp();
    const emailValue = "a".repeat(255);
    await fillNaturalPerson(user, { email: emailValue, postcode: "NOPE" });
    await submitParty(user);

    const email = screen.getByRole("textbox", { name: "Email address" });
    const postcode = screen.getByRole("textbox", { name: "Postcode" });
    const fullName = screen.getByRole("textbox", { name: "Full name" });
    expectSeparateFieldIssues(email, [
      "email must be at most 254 characters.",
      "email must be a valid email address.",
    ]);
    expectFieldMessage(postcode, "postcode must be a valid UK postcode.");

    await user.click(fullName);
    expectSeparateFieldIssues(email, [
      "email must be at most 254 characters.",
      "email must be a valid email address.",
    ]);
    expectFieldMessage(postcode, "postcode must be a valid UK postcode.");

    await user.click(email);
    expect(email).toHaveFocus();
    expect(email).toHaveValue(emailValue);
    expect(email).not.toHaveAttribute("aria-invalid", "true");
    expect(email).not.toHaveAccessibleDescription();
    expect(
      screen.queryByRole("link", { name: "email must be at most 254 characters." }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "email must be a valid email address." }),
    ).not.toBeInTheDocument();
    expectFieldMessage(postcode, "postcode must be a valid UK postcode.");
    expect(
      screen.getByRole("link", { name: "postcode must be a valid UK postcode." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("alert", { name: "There is a problem" }),
    ).not.toHaveFocus();

    await submitParty(user);
    expectSeparateFieldIssues(email, [
      "email must be at most 254 characters.",
      "email must be a valid email address.",
    ]);
    expectFieldMessage(postcode, "postcode must be a valid UK postcode.");
    expect(screen.getByRole("alert", { name: "There is a problem" })).toHaveFocus();
  });

  it("posts the Natural Person example body", async () => {
    const user = userEvent.setup();
    let posted: unknown;
    server.use(
      http.post("*/parties", async ({ request }) => {
        posted = parseUnknownJson(await request.text());
        return HttpResponse.json({ id: "party_created" }, { status: 201 });
      }),
    );
    const store = renderApp();

    await fillNaturalPerson(user);
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");
    await submitParty(user);

    assertRecord(posted);
    expect(Object.keys(posted)).toEqual([
      "type",
      "email",
      "postcode",
      "fullName",
      "dateOfBirth",
    ]);
    expect(posted).toEqual({
      type: "Natural Person",
      email: "ada@example.com",
      postcode: "SW1A 1AA",
      fullName: "Ada Lovelace",
      dateOfBirth: "1900-01-01",
    });
    expect(store.getState().party.status).toBe("success");
    expect(store.getState().party.draft).toMatchObject({
      partyType: "Natural Person",
      fullName: "Ada Lovelace",
      dateOfBirth: "1900-01-01",
      registeredName: "",
      companyRegistrationNumber: "",
    });
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");
  });

  it("stores the 400 field errors without clearing the draft", async () => {
    const user = userEvent.setup();
    const fieldErrors = [
      { field: "email", message: "email must be a valid email address." },
      { field: "fullName", message: "fullName must be at most 140 characters." },
    ];
    server.use(
      http.post("*/parties", () =>
        HttpResponse.json({ errors: fieldErrors }, { status: 400 }),
      ),
    );
    const store = renderApp();

    await fillNaturalPerson(user);
    await submitParty(user);

    expect(store.getState().party.status).toBe("failure");
    expect(store.getState().party.errors).toEqual(fieldErrors);
    expect(store.getState().party.draft).toEqual({
      partyType: "Natural Person",
      email: "ada@example.com",
      postcode: "SW1A 1AA",
      fullName: "Ada Lovelace",
      dateOfBirth: "1900-01-01",
      registeredName: "",
      companyRegistrationNumber: "",
    });
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");
    expectFieldMessage(
      screen.getByRole("textbox", { name: "Email address" }),
      "email must be a valid email address.",
    );
  });

  it("records failure without field errors when the server returns 500 and leaves the draft", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/parties", () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 }),
      ),
    );
    const store = renderApp();

    await fillNaturalPerson(user);
    await submitParty(user);

    expect(store.getState().party.status).toBe("failure");
    expect(store.getState().party.errors).toEqual([]);
    expect(
      screen.queryByRole("alert", { name: "There is a problem" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeValid();
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");
    expect(store.getState().party.draft).toMatchObject({
      email: "ada@example.com",
      fullName: "Ada Lovelace",
      dateOfBirth: "1900-01-01",
    });
  });

  it("stores client validation issues and does not post", async () => {
    const user = userEvent.setup();
    let posts = 0;
    server.use(
      http.post("*/parties", () => {
        posts += 1;
        return HttpResponse.json({ id: "party_unexpected" }, { status: 201 });
      }),
    );
    const store = renderApp();

    await fillNaturalPerson(user, { email: "" });
    await submitParty(user);

    expect(posts).toBe(0);
    expect(store.getState().party.status).toBe("idle");
    expect(store.getState().party.draft.email).toBe("");
    expect(store.getState().party.draft.fullName).toBe("Ada Lovelace");
    expect(store.getState().party.errors).toEqual(
      expect.arrayContaining([
        { field: "email", message: "email must be a valid email address." },
      ]),
    );
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
  });

  it("paints each 400 field message onto its control", async () => {
    const user = userEvent.setup();
    const fieldErrors = [
      { field: "email", message: "email is not on the allow list." },
      { field: "fullName", message: "fullName contains a blocked term." },
    ];
    server.use(
      http.post("*/parties", () =>
        HttpResponse.json({ errors: fieldErrors }, { status: 400 }),
      ),
    );
    renderApp();

    await fillNaturalPerson(user);
    await submitParty(user);

    expectFieldMessage(
      screen.getByRole("textbox", { name: "Email address" }),
      "email is not on the allow list.",
    );
    expectFieldMessage(
      screen.getByRole("textbox", { name: "Full name" }),
      "fullName contains a blocked term.",
    );
    expect(
      screen.getByRole("link", { name: "email is not on the allow list." }),
    ).toHaveAttribute("href", "#email");
    expect(
      screen.getByRole("link", { name: "fullName contains a blocked term." }),
    ).toHaveAttribute("href", "#fullName");
    const notification = screen.getByRole("alert", {
      name: /email is not on the allow list/,
    });
    expect(notification).toHaveTextContent("email is not on the allow list.");
    expect(notification).toHaveTextContent(
      "fullName contains a blocked term.",
    );
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
  });
});
