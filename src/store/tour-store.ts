import { create } from "zustand";

interface TourState {
  open: boolean;
  /** Where the tour was opened from, so the last step can say the right thing. */
  context: "app" | "landing";
  start: (context?: "app" | "landing") => void;
  close: () => void;
}

export const useTour = create<TourState>((set) => ({
  open: false,
  context: "app",
  start: (context = "app") => set({ open: true, context }),
  close: () => set({ open: false }),
}));
