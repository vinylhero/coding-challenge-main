# Create party plan

Build the “add a party” screen from [CHALLENGE.md](./CHALLENGE.md) on the shell that is already there: Mantine, the sepia theme, `Notifications` in the top right, and `createParty()` from `src/generated`.

Each task is implemented and checked before the next one starts. UI tasks get a pass at 320px wide. `npm run check` must pass at the end of every task.

## Decisions

- **One screen, two field sets.** A party-type control switches which fields are mounted. Email and postcode are shared. Switching type keeps every value already typed, including values for the hidden type. The request body is a different object from that draft. Build it with the rules in [Request body](#request-body).
- **Dropdown, default Natural Person.** A labelled select lists `Natural Person` and `Legal Entity`. The initial value is Natural Person, before the user touches it.
- **Client validation with Zod.** Zod is already a dependency. Copy the rules and the message strings below into a client schema. Keep that schema in the form’s own module. The form stays independent of `src/mocks/`. Validate on submit. When validation fails, skip `createParty()`.
- **No NgRx.** The app is React, and NgRx is an Angular store. Submission goes through a Redux Toolkit slice plus a thunk. The slice holds the draft, the submit status (`idle`, `submitting`, `success`, `failure`), and the last `errors[]`. Components dispatch. The thunk calls `createParty()`.
- **The same field-error UI for client and server.** Client validation failures and a `400` or `409` from the server both render an alert at the top of the form and an error on each named field. A failed request also raises a top-right notification. Success is a top-right notification with fireworks. Typed values stay in the inputs after every failure so the user can retry.
- **Accessibility and motion.** The alert is a live region. Move focus to it when it appears. Every control has an accessible name, and each field error is tied to its input. Fireworks do not run when `prefers-reduced-motion: reduce` is set.

## Request body

`PartyCreate` requires `type`, `email`, and `postcode`. The mock then rejects a Natural Person body that includes `registeredName` or `companyRegistrationNumber`, and a Legal Entity body that includes `fullName` or `dateOfBirth`. A present empty string counts as included: `isPresent` is `value !== undefined && value !== ""`, and a present value on a forbidden field returns “must not be set”.

Build the body from the selected type. Include `type`. Include the shared fields and that type’s fields. Leave the other type’s keys off the object. Do this when the stored value is text and when it is `""`.

Natural Person, keys exactly these five:

```json
{
  "type": "Natural Person",
  "email": "ada@example.com",
  "postcode": "SW1A 1AA",
  "fullName": "Ada Lovelace",
  "dateOfBirth": "1815-12-10"
}
```

Legal Entity, keys exactly these five:

```json
{
  "type": "Legal Entity",
  "email": "ada@example.com",
  "postcode": "SW1A 1AA",
  "registeredName": "Acme Ltd",
  "companyRegistrationNumber": "AB123456"
}
```

A test that switches type, fills the hidden type, and submits asserts `Object.keys(body)` is that list. Holding `"Acme Ltd"` in the draft while Natural Person is selected still produces a body without `registeredName`.

## Validation rules

Copy these predicates. Report every Zod issue, in the order the checks fail. A length check and a pattern check can both fail for one field; the `400` body then contains both messages on that field.

Shared:

| Field | Check | Message |
| --- | --- | --- |
| Email | Missing or not a string. | `email is required.` |
| Email | Longer than 254 characters. | `email must be at most 254 characters.` |
| Email | Fails `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. | `email must be a valid email address.` |
| Postcode | Missing or not a string. | `postcode is required.` |
| Postcode | Longer than 8 characters. | `postcode must be at most 8 characters.` |
| Postcode | Fails `/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/`. | `postcode must be a valid UK postcode.` |

`""` is a string, so a blank email fails the format check and a blank postcode fails the pattern check. The “is required.” message for those two fields is the missing-value branch. Test that branch with `undefined`. The blank-input UI test expects the format message for email and the pattern message for postcode.

The postcode pattern cannot match a string longer than 8 characters. An over-long postcode therefore yields both messages, max length first. Test the pattern with a string of length 8 or less, such as `NOPE`.

An email longer than 254 that also fails the format yields both messages, max length first. Test the max-length message on its own with a string longer than 254 that matches the email regex.

Natural Person. Treat only `undefined` and `""` as missing. A value of `" "` is present.

| Field | Check | Message |
| --- | --- | --- |
| Full name | Missing. | `fullName is required.` |
| Full name | Longer than 140 characters. | `fullName must be at most 140 characters.` |
| Date of birth | Missing. | `dateOfBirth is required.` |
| Date of birth | Fails `/^\d{4}-\d{2}-\d{2}$/`. | `dateOfBirth must be an ISO date (YYYY-MM-DD).` |
| Date of birth | Matches that pattern and `Number.isNaN(Date.parse(value))`. | `dateOfBirth must be a real date.` |
| Date of birth | `Date.parse(value) >= Date.now()`. | `dateOfBirth must be in the past.` |

Run the date checks in that order, which is the mock’s order. Use `2024-13-01` for the “real date” test. `Date.parse("2024-02-31")` returns a number in this runtime, so the mock accepts it as a real past date. Use a `YYYY-MM-DD` value that makes `Date.parse(value) >= Date.now()` for the past test. Compare with that expression. A date-only string parses as UTC midnight, so today’s date can pass once that instant has passed.

Legal Entity. The same missing check: `undefined` and `""` only.

| Field | Check | Message |
| --- | --- | --- |
| Registered name | Missing. | `registeredName is required.` |
| Registered name | Longer than 160 characters. | `registeredName must be at most 160 characters.` |
| Company registration number | Missing. | `companyRegistrationNumber is required.` |
| Company registration number | Fails `/^[A-Za-z0-9]{8}$/`. | `companyRegistrationNumber must be 8 alphanumeric characters.` |

One company-number message covers every pattern failure. Give it three tests: 7 characters (`ABC1234`), 9 characters (`ABC123456`), and 8 characters that include a symbol (`ABCD123!`).

The client schema also rejects the inactive type’s fields, with the mock’s messages, so a bad payload fails before the request:

- `registeredName must not be set for a Natural Person.`
- `companyRegistrationNumber must not be set for a Natural Person.`
- `fullName must not be set for a Legal Entity.`
- `dateOfBirth must not be set for a Legal Entity.`

The payload builder omits those keys, so the form does not show these four messages. Cover them with schema tests.

Server only, so the client cannot decide these up front:

- `409` with `errors: [{ field: "email", message: "A party with this email already exists." }]`. `taken@example.com` is the mock for this.
- `500` with `{ message: "Server error" }` when the handler is overridden the way `api.test.ts` already does. This body has no `errors` array.

## Tasks

### 1. Party type dropdown

Add a labelled select under the “Create party” heading. Options are Natural Person and Legal Entity. Natural Person is selected on first render.

Done when a test shows the default, then chooses Legal Entity and reads that value back. Keyboard users can open the control and change it.

### 2. Natural Person form

While Natural Person is selected, show email, postcode, full name, date of birth, and a submit button. One column. Labels are visible and tied to the inputs. Date of birth uses a date input. No validation messages yet. Submit does not call the API.

Done when a test fills every field and finds no Legal Entity fields on the page.

### 3. Legal Entity form

While Legal Entity is selected, show email, postcode, registered name, company registration number, and the same submit button. Hide the Natural Person-only fields.

Done when a test switches type and sees only the Legal Entity fields, and when switching back restores the Natural Person values typed in task 2. Restoring includes a value the user had typed and then left behind by switching away.

### 4. Validation for both forms

Add the client Zod schema from [Validation rules](#validation-rules). Validate on submit. Mark invalid fields and set each message on the control. Skip the request when validation fails.

Each row in the tables gets its own test, including the three company-number inputs, both email length cases, the over-long postcode that returns two messages, and `undefined` for the email and postcode “is required.” branches. A blank email field shows `email must be a valid email address.` A blank postcode field shows `postcode must be a valid UK postcode.` Schema tests for the four “must not be set” messages submit a body that includes the forbidden key.

Done when changing a message, dropping a check, or merging the two length-and-pattern issues into one fails the matching test.

### 5. Summary alert

When submit finds invalid fields, render an alert at the top of the form. It lists every issue. Each item is a link to that input (`href` to the field id). Two issues on one field produce two items, both linking to that field. Move focus to the alert. Fixing the form and submitting a valid body removes the alert. A later invalid submit replaces the alert with the new issues.

Done when a test with two empty fields finds both links, follows one, and lands on that input. The empty-email link text is the format message. The empty-postcode link text is the pattern message.

### 6. Submit through the store

Add the Redux Toolkit store and a `createParty` thunk. Dispatch it from submit after validation passes. The thunk posts the [request body](#request-body) for the selected type. While the request is in flight, disable the submit button. Record `idle`, `submitting`, `success`, and `failure` on the slice. On a `400` or `409`, store that response’s `errors[]` and leave the draft as typed.

Done when tests assert both example bodies with exact keys, including a draft that still holds the hidden type’s values, and when a `400` stores the field errors without clearing the draft.

### 7. Success and failure notifications, fireworks on success

On success, show a Mantine notification in the top right confirming the party was created, clear the summary alert and the field errors, and play fireworks around that corner. Leave the form as-is. The acceptance criterion is confirmation. Resetting the form waits for a later decision.

On a `400` or `409`, render the stored `errors[]` with the task 5 alert and on the named fields, and show a top-right notification that includes those messages. `taken@example.com` puts `A party with this email already exists.` on the email field, in the alert, and in the notification.

On a `500`, show a notification whose text is `Server error`. Leave the summary alert and the field errors clear of any invented field list. This body has no `errors` array.

Leave every typed value in place for all three failures.

Fireworks are decorative. They do not replace the notification text, and they do not run under reduced motion.

Done when a test sees the success notification after a valid create, the field error plus the alert plus the notification after `taken@example.com`, the notification `Server error` after a `500` with the inputs still filled, and a `400` that paints each returned field message onto its control. A browser pass confirms the fireworks and a 320px layout of the whole flow.

## Out of scope

- A mutation-testing runner.
- Editing `src/generated` or the mock’s rules, except if a test needs a one-off handler override the way `api.test.ts` already does for a `500`.
- Any party endpoint other than `POST /parties`.
