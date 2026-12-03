import { useState, type ReactNode, type SubmitEvent } from "react";
import {
  Box,
  Button,
  Container,
  Select,
  Stack,
  TextInput,
  Title,
} from "@mantine/core";
import { partyFieldIssues, type PartyIssue } from "./partySchema.ts";

const partyTypes = ["Natural Person", "Legal Entity"];

interface PartyDraft {
  partyType: string | null;
  email: string;
  postcode: string;
  fullName: string;
  dateOfBirth: string;
  registeredName: string;
  companyRegistrationNumber: string;
}

function validationBody(draft: PartyDraft): Record<string, string> | null {
  if (draft.partyType === "Natural Person") {
    return {
      type: draft.partyType,
      email: draft.email,
      postcode: draft.postcode,
      fullName: draft.fullName,
      dateOfBirth: draft.dateOfBirth,
    };
  }
  if (draft.partyType === "Legal Entity") {
    return {
      type: draft.partyType,
      email: draft.email,
      postcode: draft.postcode,
      registeredName: draft.registeredName,
      companyRegistrationNumber: draft.companyRegistrationNumber,
    };
  }
  return null;
}

function messagesFor(issues: readonly PartyIssue[], field: string): string[] {
  return issues
    .filter((issue) => issue.field === field)
    .map((issue) => issue.message);
}

function FieldError({ messages }: { messages: readonly string[] }) {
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
  return <FieldError messages={messages} />;
}

export default function App() {
  const [partyType, setPartyType] = useState<string | null>("Natural Person");
  const [email, setEmail] = useState("");
  const [postcode, setPostcode] = useState("");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [registeredName, setRegisteredName] = useState("");
  const [companyRegistrationNumber, setCompanyRegistrationNumber] =
    useState("");
  const [issues, setIssues] = useState<PartyIssue[]>([]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = validationBody({
      partyType,
      email,
      postcode,
      fullName,
      dateOfBirth,
      registeredName,
      companyRegistrationNumber,
    });
    setIssues(body === null ? [] : partyFieldIssues(body));
  }

  const showNaturalPersonFields = partyType === "Natural Person";
  const showLegalEntityFields = partyType === "Legal Entity";
  const emailMessages = messagesFor(issues, "email");
  const postcodeMessages = messagesFor(issues, "postcode");
  const fullNameMessages = messagesFor(issues, "fullName");
  const dateOfBirthMessages = messagesFor(issues, "dateOfBirth");
  const registeredNameMessages = messagesFor(issues, "registeredName");
  const companyRegistrationNumberMessages = messagesFor(
    issues,
    "companyRegistrationNumber",
  );

  return (
    <Box component="main" mih="100dvh" py="xl" bg="sepia.0">
      <Container>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <Title order={1}>Create party</Title>
            <Select
              label="Party type"
              data={partyTypes}
              value={partyType}
              onChange={setPartyType}
              allowDeselect={false}
            />
            {showNaturalPersonFields || showLegalEntityFields ? (
              <>
                <TextInput
                  label="Email address"
                  type="email"
                  value={email}
                  error={fieldError(emailMessages)}
                  onChange={(event) => {
                    setEmail(event.currentTarget.value);
                  }}
                />
                <TextInput
                  label="Postcode"
                  value={postcode}
                  error={fieldError(postcodeMessages)}
                  onChange={(event) => {
                    setPostcode(event.currentTarget.value);
                  }}
                />
                {showNaturalPersonFields ? (
                  <>
                    <TextInput
                      label="Full name"
                      value={fullName}
                      error={fieldError(fullNameMessages)}
                      onChange={(event) => {
                        setFullName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      label="Date of birth"
                      type="date"
                      value={dateOfBirth}
                      error={fieldError(dateOfBirthMessages)}
                      onChange={(event) => {
                        setDateOfBirth(event.currentTarget.value);
                      }}
                    />
                  </>
                ) : (
                  <>
                    <TextInput
                      label="Registered name"
                      value={registeredName}
                      error={fieldError(registeredNameMessages)}
                      onChange={(event) => {
                        setRegisteredName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      label="Company registration number"
                      value={companyRegistrationNumber}
                      error={fieldError(companyRegistrationNumberMessages)}
                      onChange={(event) => {
                        setCompanyRegistrationNumber(event.currentTarget.value);
                      }}
                    />
                  </>
                )}
                <Button type="submit">Create party</Button>
              </>
            ) : null}
          </Stack>
        </form>
      </Container>
    </Box>
  );
}
