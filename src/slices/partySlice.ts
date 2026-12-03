import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { createParty as postParty, type PartyCreate, type PartyCreated } from "../generated";

export interface PartyDraft {
  partyType: string | null;
  email: string;
  postcode: string;
  fullName: string;
  dateOfBirth: string;
  registeredName: string;
  companyRegistrationNumber: string;
}

export interface FieldError {
  field: string;
  message: string;
}

export type SubmitStatus = "idle" | "submitting" | "success" | "failure";

export interface PartyState {
  draft: PartyDraft;
  status: SubmitStatus;
  errors: FieldError[];
  summaryFocus: number;
}

export type DraftTextField =
  | "email"
  | "postcode"
  | "fullName"
  | "dateOfBirth"
  | "registeredName"
  | "companyRegistrationNumber";

interface SubmitRejection {
  errors?: FieldError[];
  message?: string;
}

const initialState: PartyState = {
  draft: {
    partyType: "Natural Person",
    email: "",
    postcode: "",
    fullName: "",
    dateOfBirth: "",
    registeredName: "",
    companyRegistrationNumber: "",
  },
  status: "idle",
  errors: [],
  summaryFocus: 0,
};

export function partyRequestBody(draft: PartyDraft): PartyCreate | null {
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

function isFieldError(value: unknown): value is FieldError {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!("field" in value) || !("message" in value)) {
    return false;
  }
  return typeof value.field === "string" && typeof value.message === "string";
}

function fieldErrorsFrom(error: unknown): FieldError[] | undefined {
  if (typeof error !== "object" || error === null || !("errors" in error)) {
    return undefined;
  }
  const { errors } = error;
  if (!Array.isArray(errors)) {
    return undefined;
  }
  const fieldErrors: FieldError[] = [];
  for (const item of errors) {
    if (!isFieldError(item)) {
      return undefined;
    }
    fieldErrors.push({ field: item.field, message: item.message });
  }
  return fieldErrors;
}

function messageFrom(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("message" in error)) {
    return undefined;
  }
  const { message } = error;
  if (typeof message !== "string" || message === "") {
    return undefined;
  }
  return message;
}

export const createParty = createAsyncThunk<
  PartyCreated,
  PartyCreate,
  { rejectValue: SubmitRejection }
>("party/createParty", async (body, { rejectWithValue }) => {
  try {
    const created = await postParty({ body });
    return created.data;
  } catch (error: unknown) {
    const errors = fieldErrorsFrom(error);
    if (errors !== undefined) {
      return rejectWithValue({ errors });
    }
    const message = messageFrom(error);
    if (message !== undefined) {
      return rejectWithValue({ message });
    }
    return rejectWithValue({});
  }
});

const partySlice = createSlice({
  name: "party",
  initialState,
  reducers: {
    partyTypeChanged(state, action: PayloadAction<string | null>) {
      if (state.status === "submitting") {
        return;
      }
      if (state.draft.partyType === action.payload) {
        return;
      }
      state.draft.partyType = action.payload;
      state.draft.email = "";
      state.draft.postcode = "";
      state.draft.fullName = "";
      state.draft.dateOfBirth = "";
      state.draft.registeredName = "";
      state.draft.companyRegistrationNumber = "";
      state.errors = [];
      state.status = "idle";
    },
    draftTextChanged(
      state,
      action: PayloadAction<{ field: DraftTextField; value: string }>,
    ) {
      state.draft[action.payload.field] = action.payload.value;
    },
    fieldTouched(state, action: PayloadAction<DraftTextField>) {
      state.errors = state.errors.filter(
        (error) => error.field !== action.payload,
      );
    },
    clientIssuesStored(state, action: PayloadAction<FieldError[]>) {
      state.status = "idle";
      state.errors = action.payload;
      if (action.payload.length > 0) {
        state.summaryFocus += 1;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createParty.pending, (state) => {
        state.status = "submitting";
        state.errors = [];
      })
      .addCase(createParty.fulfilled, (state) => {
        state.status = "success";
        state.errors = [];
      })
      .addCase(createParty.rejected, (state, action) => {
        state.status = "failure";
        state.errors = action.payload?.errors ?? [];
        if (state.errors.length > 0) {
          state.summaryFocus += 1;
        }
      });
  },
});

export const {
  partyTypeChanged,
  draftTextChanged,
  fieldTouched,
  clientIssuesStored,
} = partySlice.actions;

export const partyReducer = partySlice.reducer;
