import { useEffect, useRef } from "react";
import { Alert, Anchor, List } from "@mantine/core";
import type { FieldError } from "../slices/partySlice.ts";

function focusLinkedField(field: string) {
  const element = document.getElementById(field);
  if (element instanceof HTMLElement) {
    element.focus();
  }
}

export function SummaryAlert({
  issues,
  focusKey,
}: {
  issues: readonly FieldError[];
  focusKey: number;
}) {
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    alertRef.current?.focus();
  }, [focusKey]);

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
