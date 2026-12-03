import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server.ts";
import {
  choosePartyType,
  expectFieldMessage,
  fillNaturalPerson,
  renderApp,
  submitParty,
} from "../test/partyForm.tsx";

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
    expect(screen.getByRole("combobox", { name: "Party type" })).toHaveValue(
      "Legal Entity",
    );

    const heading = screen.getByRole("heading", { name: "Create party" });
    const email = screen.getByRole("textbox", { name: "Email address" });
    const form = email.closest("form");
    if (!(form instanceof HTMLFormElement)) {
      throw new Error("Create party form is missing.");
    }
    expect(form).not.toContainElement(partyType);
    expect(form).not.toContainElement(heading);
    expect(
      heading.compareDocumentPosition(partyType) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      partyType.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("clears every field and the validation alert when switching party type", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "ada@example.com",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Full name" }),
      "Ada Lovelace",
    );
    await submitParty(user);
    expect(
      screen.getByRole("alert", { name: "There is a problem" }),
    ).toBeInTheDocument();
    expectFieldMessage(
      screen.getByRole("textbox", { name: "Postcode" }),
      "postcode must be a valid UK postcode.",
    );

    await choosePartyType(user, "Legal Entity");

    expect(screen.getByRole("combobox", { name: "Party type" })).toHaveValue(
      "Legal Entity",
    );
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "",
    );
    expect(screen.getByRole("textbox", { name: "Email address" })).toBeValid();
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Registered name" })).toHaveValue(
      "",
    );
    expect(
      screen.getByRole("textbox", { name: "Company registration number" }),
    ).toHaveValue("");
    expect(
      screen.queryByRole("alert", { name: "There is a problem" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: "Full name" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
    expect(screen.queryByText("ada@example.com")).not.toBeInTheDocument();

    await user.type(
      screen.getByRole("textbox", { name: "Registered name" }),
      "Acme Ltd",
    );
    await choosePartyType(user, "Natural Person");

    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "",
    );
    expect(screen.getByRole("textbox", { name: "Postcode" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("");
    expect(screen.getByLabelText("Date of birth")).toHaveValue("");
    expect(screen.queryByText("Acme Ltd")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: "Registered name" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: "Company registration number" }),
    ).not.toBeInTheDocument();
  });

  it("shows Saving, greys out Create party, and ignores another submit while the request is in flight", async () => {
    const user = userEvent.setup();
    let posts = 0;
    let releaseRequest: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      releaseRequest = resolve;
    });
    server.use(
      http.post("*/parties", async () => {
        posts += 1;
        await gate;
        return HttpResponse.json({ id: "party_held" }, { status: 201 });
      }),
    );
    const store = renderApp();

    await fillNaturalPerson(user);
    const button = screen.getByRole("button", { name: "Create party" });
    expect(button).toBeEnabled();

    const submitted = user.click(button);
    await waitFor(() => {
      expect(button).toBeDisabled();
    });
    expect(button).toHaveAccessibleName("Saving");
    expect(screen.getByTestId("saving-spinner")).toBeVisible();
    expect(store.getState().party.status).toBe("submitting");
    expect(screen.getByRole("combobox", { name: "Party type" })).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );

    const form = button.closest("form");
    if (!(form instanceof HTMLFormElement)) {
      throw new Error("Create party form is missing.");
    }
    fireEvent.submit(form);
    expect(posts).toBe(1);

    releaseRequest();
    await submitted;
    await waitFor(() => {
      expect(store.getState().party.status).toBe("success");
    });
    expect(screen.getByRole("button", { name: "Create party" })).toBeEnabled();
    expect(screen.queryByTestId("saving-spinner")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(
      "ada@example.com",
    );
    expect(store.getState().party.draft.fullName).toBe("Ada Lovelace");
  });
});
