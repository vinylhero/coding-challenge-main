import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server.ts";
import {
  assertRecord,
  choosePartyType,
  expectFieldMessage,
  fillLegalEntity,
  fillNaturalPerson,
  parseUnknownJson,
  pasteValue,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

describe("LegalEntityForm", () => {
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

    await submitParty(user);

    expect(email).toHaveValue("ada@example.com");
    expect(postcode).toHaveValue("SW1A 1AA");
    expect(registeredName).toHaveValue("Acme Ltd");
    expect(companyRegistrationNumber).toHaveValue("AB123456");
    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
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

  it("posts the Legal Entity example body after a filled Natural Person form was cleared", async () => {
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
    await choosePartyType(user, "Legal Entity");
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "",
    );
    await pasteValue(
      user,
      screen.getByRole("textbox", { name: "Email address" }),
      "ada@example.com",
    );
    await pasteValue(
      user,
      screen.getByRole("textbox", { name: "Postcode" }),
      "SW1A 1AA",
    );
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
    await submitParty(user);

    assertRecord(posted);
    expect(Object.keys(posted)).toEqual([
      "type",
      "email",
      "postcode",
      "registeredName",
      "companyRegistrationNumber",
    ]);
    expect(posted).toEqual({
      type: "Legal Entity",
      email: "ada@example.com",
      postcode: "SW1A 1AA",
      registeredName: "Acme Ltd",
      companyRegistrationNumber: "AB123456",
    });
    expect(store.getState().party.status).toBe("success");
    expect(store.getState().party.draft).toMatchObject({
      partyType: "Legal Entity",
      fullName: "",
      dateOfBirth: "",
      registeredName: "Acme Ltd",
      companyRegistrationNumber: "AB123456",
    });
    expect(screen.getByRole("textbox", { name: "Registered name" })).toHaveValue(
      "Acme Ltd",
    );
    expect(
      screen.getByRole("textbox", { name: "Company registration number" }),
    ).toHaveValue("AB123456");
  });
});
