import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { partyReducer } from "./slices/partySlice.ts";

export function createAppStore() {
  return configureStore({
    reducer: {
      party: partyReducer,
    },
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export function useAppDispatch(): AppDispatch {
  return useDispatch<AppDispatch>();
}

export function useAppSelector<Selected>(
  selector: (state: RootState) => Selected,
): Selected {
  return useSelector<RootState, Selected>(selector);
}
