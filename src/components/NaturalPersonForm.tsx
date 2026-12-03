import { Stack } from "@mantine/core";
import {
  CreatePartyButton,
  messagesFor,
  PartyTextField,
} from "./partyFields.tsx";
import { SummaryAlert } from "./SummaryAlert.tsx";
import { useCreatePartyForm } from "../hooks/useCreatePartyForm.ts";

export function NaturalPersonForm() {
  const {
    draft,
    issues,
    summaryFocus,
    saving,
    handleSubmit,
    changeText,
    touchField,
  } = useCreatePartyForm();

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="md">
        {issues.length > 0 ? (
          <SummaryAlert issues={issues} focusKey={summaryFocus} />
        ) : null}
        <PartyTextField
          field="email"
          label="Email address"
          type="email"
          value={draft.email}
          messages={messagesFor(issues, "email")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <PartyTextField
          field="postcode"
          label="Postcode"
          value={draft.postcode}
          messages={messagesFor(issues, "postcode")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <PartyTextField
          field="fullName"
          label="Full name"
          value={draft.fullName}
          messages={messagesFor(issues, "fullName")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <PartyTextField
          field="dateOfBirth"
          label="Date of birth"
          type="date"
          min="1900-01-01"
          value={draft.dateOfBirth}
          messages={messagesFor(issues, "dateOfBirth")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <CreatePartyButton saving={saving} />
      </Stack>
    </form>
  );
}
