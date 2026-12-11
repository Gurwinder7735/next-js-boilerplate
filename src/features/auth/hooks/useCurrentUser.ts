"use client";

import { selectCurrentUser, useAppSelector } from "@/store";

export function useCurrentUser() {
  return useAppSelector(selectCurrentUser);
}
