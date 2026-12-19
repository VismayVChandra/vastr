/**
 * Remembers, per device, that someone has already been through the intro tour.
 * The key deliberately sits outside the `vastr:` namespace so that a guest's
 * "Start over" (which wipes every `vastr:*` key) doesn't make it replay.
 * Bump the version to show the tour again after adding major features.
 */
const TOUR_KEY = "vastr-tour-v1";

export function hasSeenTour(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(TOUR_KEY) !== null;
  } catch {
    // Storage blocked: never nag.
    return true;
  }
}

export function markTourSeen(outcome: "finished" | "skipped") {
  try {
    window.localStorage.setItem(TOUR_KEY, outcome);
  } catch {
    /* ignore */
  }
}
