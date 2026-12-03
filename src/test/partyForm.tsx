import { expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MantineProvider } from "@mantine/core";
import { Notifications, notifications } from "@mantine/notifications";
import { Provider } from "react-redux";
import App from "../components/App.tsx";
import { createAppStore, type AppStore } from "../store.ts";
import { theme } from "../theme.ts";

export const earliestDateOfBirth = "1900-01-01";

export function renderApp(): AppStore {
  notifications.clean();
  const store = createAppStore();
  render(
    <Provider store={store}>
      <MantineProvider theme={theme}>
        <Notifications position="top-right" />
        <App />
      </MantineProvider>
    </Provider>,
  );
  return store;
}

export function mockPrefersReducedMotion(matches: boolean): () => void {
  const descriptor = Object.getOwnPropertyDescriptor(window, "matchMedia");
  function matchMedia(query: string) {
    return {
      matches: query === "(prefers-reduced-motion: reduce)" ? matches : false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    };
  }
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: matchMedia,
  });
  return () => {
    if (descriptor !== undefined) {
      Object.defineProperty(window, "matchMedia", descriptor);
    }
  };
}

export function parseUnknownJson(text: string): unknown {
  return JSON.parse(text) as unknown;
}

export function assertRecord(
  value: unknown,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Expected the party request body to be an object.");
  }
}

export async function choosePartyType(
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

export async function pasteValue(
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

export async function fillNaturalPerson(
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
    dateOfBirth: earliestDateOfBirth,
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

export async function fillLegalEntity(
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

export async function submitParty(user: ReturnType<typeof userEvent.setup>) {
  const button = screen.getByRole("button", { name: "Create party" });
  await user.click(button);
  await waitFor(() => {
    expect(button).toBeEnabled();
  });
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

export function expectFieldMessage(input: HTMLElement, message: string) {
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription(message);
}

export function expectSeparateFieldIssues(
  input: HTMLElement,
  messages: string[],
) {
  expect(input).toBeInvalid();
  expect(issueTexts(input)).toEqual(messages);
}
