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

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
  }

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
            {partyType === "Natural Person" ? (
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
                <Button type="submit">Create party</Button>
              </>
            ) : null}
          </Stack>
        </form>
      </Container>
    </Box>
  );
}
