import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  fillNaturalPerson,
  mockPrefersReducedMotion,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

describe("PartyFireworks", () => {
  it("shows a success notification and fireworks after a valid create", async () => {
    const user = userEvent.setup();
    renderApp();

    await fillNaturalPerson(user);
    await submitParty(user);

    expect(
      await screen.findByRole("alert", { name: /The party was created/ }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("party-fireworks")).toBeInTheDocument();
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
  });

  it("does not render fireworks when reduced motion is preferred", async () => {
    const user = userEvent.setup();
    const restore = mockPrefersReducedMotion(true);
    try {
      renderApp();
      await fillNaturalPerson(user);
      await submitParty(user);

      expect(
        await screen.findByRole("alert", { name: /The party was created/ }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("party-fireworks")).not.toBeInTheDocument();
    } finally {
      restore();
    }
  });
});
