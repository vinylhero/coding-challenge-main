import { Stack } from "@mantine/core";
import {
  CreatePartyButton,
  messagesFor,
  PartyTextField,
} from "./partyFields.tsx";
import { SummaryAlert } from "./SummaryAlert.tsx";
import { useCreatePartyForm } from "../hooks/useCreatePartyForm.ts";

export function LegalEntityForm() {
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
          field="registeredName"
          label="Registered name"
          value={draft.registeredName}
          messages={messagesFor(issues, "registeredName")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <PartyTextField
          field="companyRegistrationNumber"
          label="Company registration number"
          value={draft.companyRegistrationNumber}
          messages={messagesFor(issues, "companyRegistrationNumber")}
          onValueChange={changeText}
          onTouch={touchField}
        />
        <CreatePartyButton saving={saving} />
      </Stack>
    </form>
  );
}
