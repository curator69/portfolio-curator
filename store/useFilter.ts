import { create } from "zustand";

export const filters = ["All", "Professional", "Personal"] as const;
export type FilterName = (typeof filters)[number];

// Kept outside the Projects page, so coming back from a project finds the same
// list that its scroll position was saved on
export const useFilter = create<{
  selected: FilterName;
  setSelected: (filter: FilterName) => void;
}>()((set) => ({
  selected: "All",
  setSelected: (selected) => set({ selected }),
}));
