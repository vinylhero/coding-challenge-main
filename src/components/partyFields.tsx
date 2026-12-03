import type { ReactNode } from "react";
import { Box, Button, Loader, Select, TextInput } from "@mantine/core";
import { useCreatePartyForm } from "../hooks/useCreatePartyForm.ts";
import type { DraftTextField, FieldError } from "../slices/partySlice.ts";

const partyTypes = ["Natural Person", "Legal Entity"];

export function messagesFor(
  issues: readonly FieldError[],
  field: string,
): string[] {
  return issues
    .filter((issue) => issue.field === field)
    .map((issue) => issue.message);
}

function FieldMessages({ messages }: { messages: readonly string[] }) {
  return messages.map((message) => (
    <Box component="span" display="block" key={message}>
      {message}
    </Box>
  ));
}

function fieldError(messages: readonly string[]): ReactNode {
  if (messages.length === 0) {
    return undefined;
  }
  return <FieldMessages messages={messages} />;
}

export function PartyTypeSelect() {
  const { draft, saving, changePartyType } = useCreatePartyForm();

  return (
    <Select
      label="Party type"
      data={partyTypes}
      value={draft.partyType}
      disabled={saving}
      onChange={changePartyType}
      allowDeselect={false}
    />
  );
}

export function PartyTextField({
  field,
  label,
  type = "text",
  min,
  value,
  messages,
  onValueChange,
  onTouch,
}: {
  field: DraftTextField;
  label: string;
  type?: "text" | "email" | "date";
  min?: string;
  value: string;
  messages: readonly string[];
  onValueChange: (field: DraftTextField, value: string) => void;
  onTouch: (field: DraftTextField) => void;
}) {
  return (
    <TextInput
      id={field}
      label={label}
      type={type}
      min={min}
      value={value}
      error={fieldError(messages)}
      onFocus={() => {
        onTouch(field);
      }}
      onChange={(event) => {
        onValueChange(field, event.currentTarget.value);
      }}
    />
  );
}

export function CreatePartyButton({ saving }: { saving: boolean }) {
  return (
    <Button
      type="submit"
      disabled={saving}
      aria-busy={saving}
      leftSection={
        saving ? (
          <Loader
            size="sm"
            color="bark.8"
            data-testid="saving-spinner"
            aria-hidden="true"
          />
        ) : null
      }
    >
      {saving ? "Saving" : "Create party"}
    </Button>
  );
}
