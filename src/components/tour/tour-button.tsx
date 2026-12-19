"use client";

import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTour } from "@/store/tour-store";

/** The "?" that replays the intro tour from anywhere in the app. */
export function TourButton({
  className,
  label = false,
}: {
  className?: string;
  /** Show the words too, not just the icon. */
  label?: boolean;
}) {
  const start = useTour((s) => s.start);
  return (
    <button
      type="button"
      onClick={() => start("app")}
      aria-label="Take the tour"
      title="Take the tour"
      className={cn(
        "inline-flex items-center gap-2 rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        label ? "px-3.5 py-2.5 text-sm font-medium" : "h-9 w-9 justify-center",
        className
      )}
    >
      <CircleHelp className="h-5 w-5" />
      {label && "Take the tour"}
    </button>
  );
}
