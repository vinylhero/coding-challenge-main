import { describe, expect, it } from "vitest";
import { partyRequestBody, type PartyDraft } from "./partySlice.ts";

function draft(overrides: Partial<PartyDraft> = {}): PartyDraft {
  return {
    partyType: "Natural Person",
    email: "",
    postcode: "",
    fullName: "",
    dateOfBirth: "",
    registeredName: "",
    companyRegistrationNumber: "",
    ...overrides,
  };
}

describe("partyRequestBody", () => {
  it("includes empty strings for a Natural Person and omits Legal Entity keys", () => {
    const body = partyRequestBody(
      draft({
        registeredName: "Acme Ltd",
        companyRegistrationNumber: "AB123456",
      }),
    );

    expect(Object.keys(body ?? {})).toEqual([
      "type",
      "email",
      "postcode",
      "fullName",
      "dateOfBirth",
    ]);
    expect(body).toEqual({
      type: "Natural Person",
      email: "",
      postcode: "",
      fullName: "",
      dateOfBirth: "",
    });
  });

  it("includes empty strings for a Legal Entity and omits Natural Person keys", () => {
    const body = partyRequestBody(
      draft({
        partyType: "Legal Entity",
        fullName: "Ada Lovelace",
        dateOfBirth: "1815-12-10",
      }),
    );

    expect(Object.keys(body ?? {})).toEqual([
      "type",
      "email",
      "postcode",
      "registeredName",
      "companyRegistrationNumber",
    ]);
    expect(body).toEqual({
      type: "Legal Entity",
      email: "",
      postcode: "",
      registeredName: "",
      companyRegistrationNumber: "",
    });
  });
});
