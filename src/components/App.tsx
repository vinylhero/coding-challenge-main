import { Box, Container, Stack, Title } from "@mantine/core";
import { LegalEntityForm } from "./LegalEntityForm.tsx";
import { NaturalPersonForm } from "./NaturalPersonForm.tsx";
import { PartyFireworks } from "./PartyFireworks.tsx";
import { PartyTypeSelect } from "./partyFields.tsx";
import { useAppSelector } from "../store.ts";

export default function App() {
  const partyType = useAppSelector((state) => state.party.draft.partyType);
  const status = useAppSelector((state) => state.party.status);

  return (
    <Box component="main" mih="100dvh" py="xl" bg="sepia.0">
      <Container>
        <Stack gap="md">
          <Title order={1}>Create party</Title>
          <PartyTypeSelect />
          {partyType === "Natural Person" ? <NaturalPersonForm /> : null}
          {partyType === "Legal Entity" ? <LegalEntityForm /> : null}
        </Stack>
      </Container>
      {status === "success" ? <PartyFireworks /> : null}
    </Box>
  );
}
