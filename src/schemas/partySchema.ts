import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UK_POSTCODE_RE = /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EARLIEST_DATE_OF_BIRTH = "1900-01-01";
const COMPANY_REG_RE = /^[A-Za-z0-9]{8}$/;

function isPresent(value: string | undefined): value is string {
  return value !== undefined && value !== "";
}

export const partySchema = z
  .object({
    type: z.enum(["Natural Person", "Legal Entity"], {
      error: 'type must be "Natural Person" or "Legal Entity".',
    }),
    email: z
      .string({ error: "email is required." })
      .max(254, { error: "email must be at most 254 characters." })
      .regex(EMAIL_RE, { error: "email must be a valid email address." }),
    postcode: z
      .string({ error: "postcode is required." })
      .max(8, { error: "postcode must be at most 8 characters." })
      .regex(UK_POSTCODE_RE, {
        error: "postcode must be a valid UK postcode.",
      }),
    fullName: z.string().optional(),
    dateOfBirth: z.string().optional(),
    registeredName: z.string().optional(),
    companyRegistrationNumber: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const add = (field: string, message: string): void => {
      ctx.addIssue({ code: "custom", path: [field], message });
    };

    if (data.type === "Natural Person") {
      if (!isPresent(data.fullName)) {
        add("fullName", "fullName is required.");
      } else if (data.fullName.length > 140) {
        add("fullName", "fullName must be at most 140 characters.");
      }

      if (!isPresent(data.dateOfBirth)) {
        add("dateOfBirth", "dateOfBirth is required.");
      } else if (!ISO_DATE_RE.test(data.dateOfBirth)) {
        add("dateOfBirth", "dateOfBirth must be an ISO date (YYYY-MM-DD).");
      } else if (Number.isNaN(Date.parse(data.dateOfBirth))) {
        add("dateOfBirth", "dateOfBirth must be a real date.");
      } else if (Date.parse(data.dateOfBirth) >= Date.now()) {
        add("dateOfBirth", "dateOfBirth must be in the past.");
      } else if (data.dateOfBirth < EARLIEST_DATE_OF_BIRTH) {
        add("dateOfBirth", "dateOfBirth must be after 1900.");
      }

      if (isPresent(data.registeredName)) {
        add(
          "registeredName",
          "registeredName must not be set for a Natural Person.",
        );
      }
      if (isPresent(data.companyRegistrationNumber)) {
        add(
          "companyRegistrationNumber",
          "companyRegistrationNumber must not be set for a Natural Person.",
        );
      }
      return;
    }

    if (!isPresent(data.registeredName)) {
      add("registeredName", "registeredName is required.");
    } else if (data.registeredName.length > 160) {
      add("registeredName", "registeredName must be at most 160 characters.");
    }

    if (!isPresent(data.companyRegistrationNumber)) {
      add(
        "companyRegistrationNumber",
        "companyRegistrationNumber is required.",
      );
    } else if (!COMPANY_REG_RE.test(data.companyRegistrationNumber)) {
      add(
        "companyRegistrationNumber",
        "companyRegistrationNumber must be 8 alphanumeric characters.",
      );
    }

    if (isPresent(data.fullName)) {
      add("fullName", "fullName must not be set for a Legal Entity.");
    }
    if (isPresent(data.dateOfBirth)) {
      add("dateOfBirth", "dateOfBirth must not be set for a Legal Entity.");
    }
  });

export interface PartyIssue {
  field: string;
  message: string;
}

export function partyFieldIssues(value: unknown): PartyIssue[] {
  const parsed = partySchema.safeParse(value);
  if (parsed.success) {
    return [];
  }

  return parsed.error.issues.map((issue) => {
    const field = issue.path[0];
    return {
      field: typeof field === "string" ? field : "",
      message: issue.message,
    };
  });
}
