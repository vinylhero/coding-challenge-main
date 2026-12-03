import type { SubmitEvent } from "react";
import {
  showCreatedNotification,
  showFailureNotification,
} from "../components/partyNotifications.tsx";
import { partyFieldIssues } from "../schemas/partySchema.ts";
import {
  clientIssuesStored,
  createParty,
  draftTextChanged,
  fieldTouched,
  partyRequestBody,
  partyTypeChanged,
  type DraftTextField,
} from "../slices/partySlice.ts";
import { useAppDispatch, useAppSelector } from "../store.ts";

export function useCreatePartyForm() {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.party.draft);
  const status = useAppSelector((state) => state.party.status);
  const issues = useAppSelector((state) => state.party.errors);
  const summaryFocus = useAppSelector((state) => state.party.summaryFocus);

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

  function changePartyType(value: string | null) {
    dispatch(partyTypeChanged(value));
  }

  function changeText(field: DraftTextField, value: string) {
    dispatch(draftTextChanged({ field, value }));
  }

  function touchField(field: DraftTextField) {
    if (issues.some((issue) => issue.field === field)) {
      dispatch(fieldTouched(field));
    }
  }

  return {
    draft,
    issues,
    summaryFocus,
    saving: status === "submitting",
    handleSubmit,
    changePartyType,
    changeText,
    touchField,
  };
}
