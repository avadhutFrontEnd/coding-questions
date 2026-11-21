import { create } from "zustand";
import { persist } from "zustand/middleware";

export const STATUSES = ["not started", "in progress", "solved", "stuck", "revisit"];

// Code lives in files (and git); practice history lives in localStorage.
// byVersion["autocomplete/v1-debounced-cache"] =
//   { notes, rating (1-5), minutes, status, practicedAt (ISO) }
export const useAttempts = create(
  persist(
    (set) => ({
      byVersion: {},
      update: (key, patch) =>
        set((s) => ({
          byVersion: {
            ...s.byVersion,
            [key]: { ...s.byVersion[key], ...patch, practicedAt: new Date().toISOString() },
          },
        })),
    }),
    { name: "practice-attempts", version: 1 }
  )
);
