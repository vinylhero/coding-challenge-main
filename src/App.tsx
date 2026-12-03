import { useState, type SubmitEvent } from "react";
import {
  Box,
  Button,
  Container,
  Select,
  Stack,
  TextInput,
  Title,
} from "@mantine/core";

const partyTypes = ["Natural Person", "Legal Entity"];

export default function App() {
  const [partyType, setPartyType] = useState<string | null>("Natural Person");
  const [email, setEmail] = useState("");
  const [postcode, setPostcode] = useState("");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [registeredName, setRegisteredName] = useState("");
  const [companyRegistrationNumber, setCompanyRegistrationNumber] =
    useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  const showNaturalPersonFields = partyType === "Natural Person";
  const showLegalEntityFields = partyType === "Legal Entity";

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
                  onChange={(event) => {
                    setEmail(event.currentTarget.value);
                  }}
                />
                <TextInput
                  label="Postcode"
                  value={postcode}
                  onChange={(event) => {
                    setPostcode(event.currentTarget.value);
                  }}
                />
                {showNaturalPersonFields ? (
                  <>
                    <TextInput
                      label="Full name"
                      value={fullName}
                      onChange={(event) => {
                        setFullName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      label="Date of birth"
                      type="date"
                      value={dateOfBirth}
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
                      onChange={(event) => {
                        setRegisteredName(event.currentTarget.value);
                      }}
                    />
                    <TextInput
                      label="Company registration number"
                      value={companyRegistrationNumber}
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
