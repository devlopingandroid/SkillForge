import { useState } from "react";
import raw from "../data/dsa.json";
import type { CodingQuestion } from "./legacy-catalog";
import { useSaved, save } from "./platform";
export const coding = raw as CodingQuestion[];
export const companies = Array.from(new Set(coding.flatMap((q) => q.companies)))
  .filter((x) => x !== "Unknown")
  .sort();
export type CodingRecord = {
  solved: boolean;
  bookmark: boolean;
  updated: string;
  solvedAt?: string;
};
export function useCoding() {
  const state = useSaved<Record<string, CodingRecord>>("coding-progress", {}),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  async function toggle(id: string, field: "solved" | "bookmark") {
    if (busy || !state.ready) return;
    wait(true);
    const old = state.value[id] || {
      solved: false,
      bookmark: false,
      updated: "",
    };
    const next = {
      ...state.value,
      [id]: {
        ...old,
        [field]: !old[field],
        updated: new Date().toISOString(),
        solvedAt:
          field === "solved"
            ? !old.solved
              ? new Date().toISOString()
              : undefined
            : old.solvedAt,
      },
    };
    try {
      await save("coding-progress", next);
      state.set(next);
      fail("");
    } catch {
      fail("Could not save your progress. Try again.");
    } finally {
      wait(false);
    }
  }
  return { ...state, error: state.error || error, busy, toggle };
}
