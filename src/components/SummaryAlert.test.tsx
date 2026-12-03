import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  expectFieldMessage,
  fillNaturalPerson,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

describe("SummaryAlert", () => {
  it("lists blank email and postcode in the summary alert, focuses the alert, and follows a link to that input", async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await submitParty(user);

    const alert = screen.getByRole("alert", { name: "There is a problem" });
    const heading = screen.getByRole("heading", { name: "Create party" });
    const partyType = screen.getByRole("combobox", { name: "Party type" });
    const email = screen.getByRole("textbox", { name: "Email address" });
    const form = email.closest("form");
    if (!(form instanceof HTMLFormElement)) {
      throw new Error("Create party form is missing.");
    }
    expect(form).toContainElement(alert);
    expect(form).not.toContainElement(partyType);
    expect(form).not.toContainElement(heading);
    expect(
      heading.compareDocumentPosition(partyType) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      partyType.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      alert.compareDocumentPosition(email) & Node.DOCUMENT_POSITION_FOLLOWING,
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

    expect(
      screen.queryByRole("alert", { name: "There is a problem" }),
    ).not.toBeInTheDocument();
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
