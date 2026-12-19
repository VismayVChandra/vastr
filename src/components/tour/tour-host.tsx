"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { startGuestDemo, useAuth } from "@/hooks/use-auth";
import { hasSeenTour, markTourSeen } from "@/lib/tour";
import { useTour } from "@/store/tour-store";
import { Tour } from "./tour";

/**
 * Mounts the intro tour. Inside the app it opens by itself the first time
 * someone arrives (once per device) and whenever "?" asks for it. On the
 * landing page it only opens on request, and "try it" there starts the guest
 * demo so the visitor lands in a real, working app.
 */
export function TourHost({ context }: { context: "app" | "landing" }) {
  const router = useRouter();
  const { userId, profile, loading, isGuest } = useAuth();
  const open = useTour((s) => s.open);
  const openContext = useTour((s) => s.context);
  const start = useTour((s) => s.start);
  const close = useTour((s) => s.close);

  const ready = context === "app" && !loading && Boolean(userId) && Boolean(profile?.onboardingComplete);

  useEffect(() => {
    if (!ready || hasSeenTour()) return;
    // Let the page behind paint first, so the tour feels like it's introducing something.
    const t = setTimeout(() => {
      if (!hasSeenTour()) start("app");
    }, 900);
    return () => clearTimeout(t);
  }, [ready, start]);

  if (!open || openContext !== context) return null;

  return (
    <Tour
      context={context}
      onClose={(outcome) => {
        markTourSeen(outcome);
        close();
      }}
      onNavigate={(href) => {
        if (context === "landing" && !isGuest) startGuestDemo();
        router.push(href);
      }}
    />
  );
}
