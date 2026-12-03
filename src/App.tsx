import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import {
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  List,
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

function focusLinkedField(field: string) {
  const element = document.getElementById(field);
  if (element instanceof HTMLElement) {
    element.focus();
  }
}

function SummaryAlert({ issues }: { issues: readonly PartyIssue[] }) {
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    alertRef.current?.focus();
  }, [issues]);

  return (
    <Alert
      ref={alertRef}
      role="alert"
      tabIndex={-1}
      color="ember"
      variant="light"
      title="There is a problem"
      className="party-summary-alert"
    >
      <List spacing="sm" type="ordered">
        {issues.map((issue, index) => (
          <List.Item key={`${issue.field}:${issue.message}:${String(index)}`}>
            <Anchor
              href={`#${issue.field}`}
              c="bark.9"
              underline="always"
              onClick={() => {
                focusLinkedField(issue.field);
              }}
            >
              {issue.message}
            </Anchor>
          </List.Item>
        ))}
      </List>
    </Alert>
  );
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
            {issues.length > 0 ? <SummaryAlert issues={issues} /> : null}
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
                  id="email"
                  label="Email address"
                  type="email"
                  value={email}
                  error={fieldError(emailMessages)}
                  onChange={(event) => {
                    setEmail(event.currentTarget.value);
                  }}
                />
                <TextInput
                  id="postcode"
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
                      id="fullName"
                      label="Full name"
                      value={fullName}
                      error={fieldError(fullNameMessages)}
                      onChange={(event) => {
                        setFullName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      id="dateOfBirth"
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
                      id="registeredName"
                      label="Registered name"
                      value={registeredName}
                      error={fieldError(registeredNameMessages)}
                      onChange={(event) => {
                        setRegisteredName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      id="companyRegistrationNumber"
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
