import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server.ts";
import {
  expectFieldMessage,
  fillNaturalPerson,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

describe("party notifications", () => {
  it("shows the taken email on the field, in the alert, and in a notification", async () => {
    const user = userEvent.setup();
    const message = "A party with this email already exists.";
    renderApp();

    await fillNaturalPerson(user, { email: "taken@example.com" });
    await submitParty(user);

    const email = screen.getByRole("textbox", { name: "Email address" });
    expectFieldMessage(email, message);
    expect(email).toHaveValue("taken@example.com");
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue(
      "SW1A 1AA",
    );
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");

    const alert = screen.getByRole("alert", { name: "There is a problem" });
    const link = screen.getByRole("link", { name: message });
    expect(alert).toContainElement(link);
    expect(link).toHaveAttribute("href", "#email");
    expect(alert).toHaveTextContent(message);
    expect(screen.getByRole("alert", { name: message })).toHaveTextContent(
      message,
    );
  });

  it("shows a Server error notification without a summary alert when the server returns 500", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/parties", () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 }),
      ),
    );
    renderApp();

    await fillNaturalPerson(user);
    await submitParty(user);

    const notification = await screen.findByRole("alert", {
      name: /Server error/,
    });
    expect(notification).toHaveTextContent(/^Server error$/);
    expect(
      screen.queryByRole("alert", { name: "There is a problem" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    const email = screen.getByRole("textbox", { name: "Email address" });
    expect(email).toHaveValue("ada@example.com");
    expect(email).toBeValid();
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Ada Lovelace",
    );
    expect(screen.getByLabelText("Date of birth")).toHaveValue("1900-01-01");
  });
});
