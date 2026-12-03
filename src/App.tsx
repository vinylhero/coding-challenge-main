import { useState } from "react";
import { Box, Container, Select, Stack, Title } from "@mantine/core";

const partyTypes = ["Natural Person", "Legal Entity"];

export default function App() {
  const [partyType, setPartyType] = useState<string | null>("Natural Person");

  return (
    <Box component="main" mih="100dvh" py="xl" bg="sepia.0">
      <Container>
        <Stack gap="md">
          <Title order={1}>Create party</Title>
          <Select
            label="Party type"
            data={partyTypes}
            value={partyType}
            onChange={setPartyType}
            allowDeselect={false}
          />
        </Stack>
      </Container>
    </Box>
  );
}
