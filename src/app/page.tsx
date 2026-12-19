"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleHelp, Play } from "lucide-react";
import { startGuestDemo, useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { TourHost } from "@/components/tour/tour-host";
import { useTour } from "@/store/tour-store";

export default function LandingPage() {
  const router = useRouter();
  const { userId, profile, loading, isDemoMode, isGuest } = useAuth();
  const startTour = useTour((s) => s.start);

  useEffect(() => {
    if (loading) return;
    // Local-only setups and signed-in members go straight in. A guest stays on
    // this page so they can still reach sign-up, with a "continue" button.
    if (isDemoMode || (userId && !isGuest)) {
      router.replace(profile?.onboardingComplete ? "/home" : "/onboarding");
    }
  }, [loading, isDemoMode, isGuest, userId, profile, router]);

  if (loading || isDemoMode || (userId && !isGuest)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="font-display text-2xl animate-pulse">Vastr</p>
      </div>
    );
  }

  function tryDemo() {
    if (!isGuest) startGuestDemo();
    router.push("/home");
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="mx-auto w-full max-w-5xl px-6 py-6 flex items-center justify-between">
        <span className="font-display text-2xl">Vastr</span>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Sign up</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-3xl px-6 py-16 text-center space-y-7">
          <p className="text-sm font-medium text-accent tracking-wide uppercase">
            Your Personal AI Fashion Operating System
          </p>
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05]">
            Never wonder
            <br />
            what to wear again.
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Digitize your wardrobe, tell Vastr about your day, and get outfits built from clothes
            you actually own — matched to the weather, the occasion, and your style.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button size="lg" className="w-full sm:w-auto" onClick={tryDemo}>
              <Play className="h-4 w-4" />
              {isGuest ? "Continue the demo" : "Try the demo"}
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
              <Link href="/signup">Create your wardrobe</Link>
            </Button>
          </div>
          <button
            type="button"
            onClick={() => startTour("landing")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4"
          >
            <CircleHelp className="h-4 w-4" /> See what Vastr can do in 60 seconds
          </button>
          <p className="text-sm text-muted-foreground">
            No sign-up needed to look around. Already a member?{" "}
            <Link href="/login" className="text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </main>

      <TourHost context="landing" />

      <footer className="mx-auto w-full max-w-5xl px-6 py-6 text-center text-xs text-muted-foreground">
        {isSupabaseConfigured ? "Powered by Supabase" : "Running in local demo mode"}
      </footer>
    </div>
  );
}
