import { Stack } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import type { FieldError } from "../slices/partySlice.ts";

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

export function showCreatedNotification() {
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

export function showFailureNotification(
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
