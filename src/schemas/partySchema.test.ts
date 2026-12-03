import { describe, expect, it } from "vitest";
import { partyFieldIssues } from "./partySchema.ts";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function naturalPerson(
  overrides: Partial<Record<string, string | undefined>> = {},
): Record<string, string | undefined> {
  return {
    type: "Natural Person",
    email: "ada@example.com",
    postcode: "SW1A 1AA",
    fullName: "Ada Lovelace",
    dateOfBirth: "1900-01-01",
    ...overrides,
  };
}

function legalEntity(
  overrides: Partial<Record<string, string | undefined>> = {},
): Record<string, string | undefined> {
  return {
    type: "Legal Entity",
    email: "ada@example.com",
    postcode: "SW1A 1AA",
    registeredName: "Acme Ltd",
    companyRegistrationNumber: "AB123456",
    ...overrides,
  };
}

describe("partyFieldIssues", () => {
  it("rejects a missing email with the required message", () => {
    expect(partyFieldIssues(naturalPerson({ email: undefined }))).toEqual([
      { field: "email", message: "email is required." },
    ]);
  });

  it("rejects a blank email with the format message", () => {
    expect(partyFieldIssues(naturalPerson({ email: "" }))).toEqual([
      { field: "email", message: "email must be a valid email address." },
    ]);
  });

  it("rejects an over-long invalid email with the max-length issue before the format issue", () => {
    const email = "a".repeat(255);
    expect(email.length).toBeGreaterThan(254);
    expect(email).not.toMatch(EMAIL_RE);

    expect(partyFieldIssues(naturalPerson({ email }))).toEqual([
      { field: "email", message: "email must be at most 254 characters." },
      { field: "email", message: "email must be a valid email address." },
    ]);
  });

  it("rejects an over-long email that matches the format with only the max-length message", () => {
    const email = `${"a".repeat(250)}@b.co`;
    expect(email.length).toBeGreaterThan(254);
    expect(email).toMatch(EMAIL_RE);

    expect(partyFieldIssues(naturalPerson({ email }))).toEqual([
      { field: "email", message: "email must be at most 254 characters." },
    ]);
  });

  it("accepts an email of 254 characters that matches the format", () => {
    const email = `${"a".repeat(249)}@b.co`;
    expect(email).toHaveLength(254);
    expect(email).toMatch(EMAIL_RE);

    expect(partyFieldIssues(naturalPerson({ email }))).toEqual([]);
  });

  it("rejects a missing postcode with the required message", () => {
    expect(partyFieldIssues(naturalPerson({ postcode: undefined }))).toEqual([
      { field: "postcode", message: "postcode is required." },
    ]);
  });

  it("rejects a blank postcode with the pattern message", () => {
    expect(partyFieldIssues(naturalPerson({ postcode: "" }))).toEqual([
      { field: "postcode", message: "postcode must be a valid UK postcode." },
    ]);
  });

  it("rejects an over-long postcode with the max-length issue before the pattern issue", () => {
    const postcode = "SW1A 1AAA";
    expect(postcode.length).toBeGreaterThan(8);

    expect(partyFieldIssues(naturalPerson({ postcode }))).toEqual([
      { field: "postcode", message: "postcode must be at most 8 characters." },
      { field: "postcode", message: "postcode must be a valid UK postcode." },
    ]);
  });

  it("rejects postcode NOPE with the pattern message", () => {
    expect("NOPE".length).toBeLessThanOrEqual(8);
    expect(partyFieldIssues(naturalPerson({ postcode: "NOPE" }))).toEqual([
      { field: "postcode", message: "postcode must be a valid UK postcode." },
    ]);
  });

  it("rejects a missing full name", () => {
    expect(partyFieldIssues(naturalPerson({ fullName: undefined }))).toEqual([
      { field: "fullName", message: "fullName is required." },
    ]);
  });

  it("rejects an empty full name", () => {
    expect(partyFieldIssues(naturalPerson({ fullName: "" }))).toEqual([
      { field: "fullName", message: "fullName is required." },
    ]);
  });

  it("accepts a full name that is a single space", () => {
    expect(partyFieldIssues(naturalPerson({ fullName: " " }))).toEqual([]);
  });

  it("accepts a full name of 140 characters", () => {
    expect(
      partyFieldIssues(naturalPerson({ fullName: "a".repeat(140) })),
    ).toEqual([]);
  });

  it("rejects a full name longer than 140 characters", () => {
    expect(
      partyFieldIssues(naturalPerson({ fullName: "a".repeat(141) })),
    ).toEqual([
      { field: "fullName", message: "fullName must be at most 140 characters." },
    ]);
  });

  it("rejects a missing date of birth", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: undefined }))).toEqual(
      [{ field: "dateOfBirth", message: "dateOfBirth is required." }],
    );
  });

  it("rejects an empty date of birth", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: "" }))).toEqual([
      { field: "dateOfBirth", message: "dateOfBirth is required." },
    ]);
  });

  it("rejects a date of birth that is not ISO format", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: "10-12-1815" }))).toEqual(
      [
        {
          field: "dateOfBirth",
          message: "dateOfBirth must be an ISO date (YYYY-MM-DD).",
        },
      ],
    );
  });

  it("rejects 2024-13-01 as a date of birth that is not a real date", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: "2024-13-01" }))).toEqual(
      [{ field: "dateOfBirth", message: "dateOfBirth must be a real date." }],
    );
  });

  it("rejects a date of birth that is not in the past", () => {
    const dateOfBirth = "2999-01-01";
    expect(Date.parse(dateOfBirth) >= Date.now()).toBe(true);

    expect(partyFieldIssues(naturalPerson({ dateOfBirth }))).toEqual([
      { field: "dateOfBirth", message: "dateOfBirth must be in the past." },
    ]);
  });

  it("rejects a date of birth before 1900", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: "1899-12-31" }))).toEqual(
      [{ field: "dateOfBirth", message: "dateOfBirth must be after 1900." }],
    );
  });

  it("accepts a date of birth of 1900-01-01", () => {
    expect(partyFieldIssues(naturalPerson({ dateOfBirth: "1900-01-01" }))).toEqual(
      [],
    );
  });

  it("rejects a missing registered name", () => {
    expect(
      partyFieldIssues(legalEntity({ registeredName: undefined })),
    ).toEqual([
      { field: "registeredName", message: "registeredName is required." },
    ]);
  });

  it("rejects an empty registered name", () => {
    expect(partyFieldIssues(legalEntity({ registeredName: "" }))).toEqual([
      { field: "registeredName", message: "registeredName is required." },
    ]);
  });

  it("accepts a registered name of 160 characters", () => {
    expect(
      partyFieldIssues(legalEntity({ registeredName: "a".repeat(160) })),
    ).toEqual([]);
  });

  it("rejects a registered name longer than 160 characters", () => {
    expect(
      partyFieldIssues(legalEntity({ registeredName: "a".repeat(161) })),
    ).toEqual([
      {
        field: "registeredName",
        message: "registeredName must be at most 160 characters.",
      },
    ]);
  });

  it("rejects a missing company registration number", () => {
    expect(
      partyFieldIssues(legalEntity({ companyRegistrationNumber: undefined })),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber is required.",
      },
    ]);
  });

  it("rejects an empty company registration number", () => {
    expect(
      partyFieldIssues(legalEntity({ companyRegistrationNumber: "" })),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber is required.",
      },
    ]);
  });

  it("rejects company registration number ABC1234", () => {
    expect(
      partyFieldIssues(legalEntity({ companyRegistrationNumber: "ABC1234" })),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber must be 8 alphanumeric characters.",
      },
    ]);
  });

  it("rejects company registration number ABC123456", () => {
    expect(
      partyFieldIssues(
        legalEntity({ companyRegistrationNumber: "ABC123456" }),
      ),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber must be 8 alphanumeric characters.",
      },
    ]);
  });

  it("rejects company registration number ABCD123!", () => {
    expect(
      partyFieldIssues(legalEntity({ companyRegistrationNumber: "ABCD123!" })),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber must be 8 alphanumeric characters.",
      },
    ]);
  });

  it("rejects registeredName on a Natural Person", () => {
    expect(
      partyFieldIssues(naturalPerson({ registeredName: "Acme Ltd" })),
    ).toEqual([
      {
        field: "registeredName",
        message: "registeredName must not be set for a Natural Person.",
      },
    ]);
  });

  it("rejects companyRegistrationNumber on a Natural Person", () => {
    expect(
      partyFieldIssues(naturalPerson({ companyRegistrationNumber: "AB123456" })),
    ).toEqual([
      {
        field: "companyRegistrationNumber",
        message:
          "companyRegistrationNumber must not be set for a Natural Person.",
      },
    ]);
  });

  it("allows an empty registeredName on a Natural Person", () => {
    expect(partyFieldIssues(naturalPerson({ registeredName: "" }))).toEqual([]);
  });

  it("allows an empty companyRegistrationNumber on a Natural Person", () => {
    expect(
      partyFieldIssues(naturalPerson({ companyRegistrationNumber: "" })),
    ).toEqual([]);
  });

  it("rejects fullName on a Legal Entity", () => {
    expect(partyFieldIssues(legalEntity({ fullName: "Ada Lovelace" }))).toEqual([
      {
        field: "fullName",
        message: "fullName must not be set for a Legal Entity.",
      },
    ]);
  });

  it("rejects dateOfBirth on a Legal Entity", () => {
    expect(partyFieldIssues(legalEntity({ dateOfBirth: "1815-12-10" }))).toEqual(
      [
        {
          field: "dateOfBirth",
          message: "dateOfBirth must not be set for a Legal Entity.",
        },
      ],
    );
  });

  it("allows an empty fullName on a Legal Entity", () => {
    expect(partyFieldIssues(legalEntity({ fullName: "" }))).toEqual([]);
  });

  it("allows an empty dateOfBirth on a Legal Entity", () => {
    expect(partyFieldIssues(legalEntity({ dateOfBirth: "" }))).toEqual([]);
  });

  it("accepts a valid Natural Person", () => {
    expect(partyFieldIssues(naturalPerson())).toEqual([]);
  });

  it("accepts a valid Legal Entity", () => {
    expect(partyFieldIssues(legalEntity())).toEqual([]);
  });

  it("reports every Natural Person issue in the order the checks fail", () => {
    expect(
      partyFieldIssues({
        type: "Natural Person",
        email: "a".repeat(255),
        postcode: "SW1A 1AAA",
        fullName: "",
        dateOfBirth: "10-12-1815",
        registeredName: "Acme Ltd",
        companyRegistrationNumber: "AB123456",
      }),
    ).toEqual([
      { field: "email", message: "email must be at most 254 characters." },
      { field: "email", message: "email must be a valid email address." },
      { field: "postcode", message: "postcode must be at most 8 characters." },
      { field: "postcode", message: "postcode must be a valid UK postcode." },
      { field: "fullName", message: "fullName is required." },
      {
        field: "dateOfBirth",
        message: "dateOfBirth must be an ISO date (YYYY-MM-DD).",
      },
      {
        field: "registeredName",
        message: "registeredName must not be set for a Natural Person.",
      },
      {
        field: "companyRegistrationNumber",
        message:
          "companyRegistrationNumber must not be set for a Natural Person.",
      },
    ]);
  });

  it("reports every Legal Entity issue in the order the checks fail", () => {
    expect(
      partyFieldIssues({
        type: "Legal Entity",
        email: "",
        postcode: "NOPE",
        registeredName: "",
        companyRegistrationNumber: "ABC1234",
        fullName: "Ada Lovelace",
        dateOfBirth: "1815-12-10",
      }),
    ).toEqual([
      { field: "email", message: "email must be a valid email address." },
      { field: "postcode", message: "postcode must be a valid UK postcode." },
      { field: "registeredName", message: "registeredName is required." },
      {
        field: "companyRegistrationNumber",
        message: "companyRegistrationNumber must be 8 alphanumeric characters.",
      },
      {
        field: "fullName",
        message: "fullName must not be set for a Legal Entity.",
      },
      {
        field: "dateOfBirth",
        message: "dateOfBirth must not be set for a Legal Entity.",
      },
    ]);
  });
});
