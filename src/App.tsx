import { useEffect, useRef, type ReactNode, type SubmitEvent } from "react";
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
import { notifications } from "@mantine/notifications";
import { partyFieldIssues, type PartyIssue } from "./partySchema.ts";
import { PartyFireworks } from "./PartyFireworks.tsx";
import {
  clientIssuesStored,
  createParty,
  draftTextChanged,
  partyRequestBody,
  partyTypeChanged,
  type FieldError,
} from "./partySlice.ts";
import { useAppDispatch, useAppSelector } from "./store.ts";

const partyTypes = ["Natural Person", "Legal Entity"];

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

const notificationClose = { "aria-label": "Dismiss notification" } as const;

function FailureMessages({ errors }: { errors: readonly FieldError[] }) {
  return (
    <Stack gap="xs">
      {errors.map((error, index) => (
        <span key={`${error.field}:${error.message}:${String(index)}`}>
          {error.message}
        </span>
      ))}
    </Stack>
  );
}

const createdMessage = "The party was created.";

function showCreatedNotification() {
  notifications.show({
    title: "Party created",
    message: createdMessage,
    "aria-label": createdMessage,
    color: "ember",
    position: "top-right",
    autoClose: 8000,
    closeButtonProps: notificationClose,
  });
}

function showFailureNotification(
  rejection: { errors?: readonly FieldError[]; message?: string } | undefined,
) {
  const errors = rejection?.errors ?? [];
  if (errors.length > 0) {
    const message = errors.map((error) => error.message).join(" ");
    notifications.show({
      title: "Could not create the party",
      message: <FailureMessages errors={errors} />,
      "aria-label": message,
      color: "bark",
      position: "top-right",
      autoClose: 8000,
      closeButtonProps: notificationClose,
    });
    return;
  }
  const message = rejection?.message ?? "Server error";
  notifications.show({
    message,
    "aria-label": message,
    color: "bark",
    position: "top-right",
    autoClose: 8000,
    closeButtonProps: notificationClose,
  });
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
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.party.draft);
  const status = useAppSelector((state) => state.party.status);
  const issues = useAppSelector((state) => state.party.errors);
  const { partyType, email, postcode, fullName, dateOfBirth, registeredName, companyRegistrationNumber } =
    draft;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") {
      return;
    }
    const body = partyRequestBody(draft);
    if (body === null) {
      dispatch(clientIssuesStored([]));
      return;
    }
    const nextIssues = partyFieldIssues(body);
    if (nextIssues.length > 0) {
      dispatch(clientIssuesStored(nextIssues));
      return;
    }
    void dispatch(createParty(body)).then((action) => {
      if (createParty.fulfilled.match(action)) {
        showCreatedNotification();
        return;
      }
      if (createParty.rejected.match(action)) {
        showFailureNotification(action.payload);
      }
    });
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
              onChange={(value) => {
                dispatch(partyTypeChanged(value));
              }}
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
                    dispatch(
                      draftTextChanged({
                        field: "email",
                        value: event.currentTarget.value,
                      }),
                    );
                  }}
                />
                <TextInput
                  id="postcode"
                  label="Postcode"
                  value={postcode}
                  error={fieldError(postcodeMessages)}
                  onChange={(event) => {
                    dispatch(
                      draftTextChanged({
                        field: "postcode",
                        value: event.currentTarget.value,
                      }),
                    );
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
                        dispatch(
                          draftTextChanged({
                            field: "fullName",
                            value: event.currentTarget.value,
                          }),
                        );
                      }}
                    />
                    <TextInput
                      id="dateOfBirth"
                      label="Date of birth"
                      type="date"
                      value={dateOfBirth}
                      error={fieldError(dateOfBirthMessages)}
                      onChange={(event) => {
                        dispatch(
                          draftTextChanged({
                            field: "dateOfBirth",
                            value: event.currentTarget.value,
                          }),
                        );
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
                        dispatch(
                          draftTextChanged({
                            field: "registeredName",
                            value: event.currentTarget.value,
                          }),
                        );
                      }}
                    />
                    <TextInput
                      id="companyRegistrationNumber"
                      label="Company registration number"
                      value={companyRegistrationNumber}
                      error={fieldError(companyRegistrationNumberMessages)}
                      onChange={(event) => {
                        dispatch(
                          draftTextChanged({
                            field: "companyRegistrationNumber",
                            value: event.currentTarget.value,
                          }),
                        );
                      }}
                    />
                  </>
                )}
                <Button type="submit" disabled={status === "submitting"}>
                  Create party
                </Button>
              </>
            ) : null}
          </Stack>
        </form>
      </Container>
      {status === "success" ? <PartyFireworks /> : null}
    </Box>
  );
}
