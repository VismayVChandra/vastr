"use client";

import { useCallback, useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  Heart,
  MessageCircle,
  PartyPopper,
  ScanSearch,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AddStage,
  ChatStage,
  FitStage,
  LearnStage,
  MissionsStage,
  StyleStage,
  WelcomeStage,
} from "./stages";

interface Step {
  id: string;
  icon: LucideIcon;
  title: string;
  lead: string;
  points: string[];
  /** One line tying this step to the next, so the tour reads as one story. */
  next?: string;
  tries?: { label: string; href: string }[];
}

const STEPS: Step[] = [
  {
    id: "welcome",
    icon: PartyPopper,
    title: "Your closet, finally working for you",
    lead: "Vastr turns the clothes you already own into outfits you'll actually wear. Here's a 60-second tour. Tap things as you go, they all work.",
    points: [
      "Outfits are built only from your own clothes",
      "It learns your taste the more you use it",
      "Nothing to set up first: you can look around right now",
    ],
    next: "First, how clothes get in",
  },
  {
    id: "add",
    icon: Camera,
    title: "Fill your closet in minutes",
    lead: "Snap or drop a photo and AI fills in the type, colour, material and vibe. No typing, no spreadsheets.",
    points: [
      "Drop many photos at once and watch the progress",
      "Or take one outfit photo, pick the person, and every garment is cut out separately",
      "Fix anything the AI got wrong with one tap",
    ],
    next: "Now watch those pieces become outfits",
    tries: [{ label: "Add clothes", href: "/wardrobe?add=1" }],
  },
  {
    id: "style",
    icon: Sparkles,
    title: "Dressed for anything, in one tap",
    lead: "Pick an occasion and get a complete look from your closet, matched to the weather and your style.",
    points: [
      "Three options per request, with the reason behind each",
      "Today's outfit is waiting on your Home page every morning",
      "Never suggests a piece you don't own",
    ],
    next: "Prefer talking? Just tell it about your day",
    tries: [{ label: "Style me", href: "/style-me" }],
  },
  {
    id: "chat",
    icon: MessageCircle,
    title: "Just tell it about your day",
    lead: "Describe your plans like you would to a friend. It splits the day into moments and remembers what you said, so you can tweak instead of starting over.",
    points: [
      "\"Different shoes\" changes only the shoes",
      "Several events in a day? One look for each",
      "Too vague? It asks one quick question",
    ],
    next: "Every look you rate teaches it more",
    tries: [{ label: "Ask the stylist", href: "/stylist" }],
  },
  {
    id: "learn",
    icon: Heart,
    title: "It learns what you like",
    lead: "Every look has a 👍 and a 👎. Vastr remembers your colours, pairings and how dressed-up you like to be, and rejected looks don't come back.",
    points: [
      "Your History page shows exactly what it has learned",
      "Recent ratings count more than old ones",
      "You can clear it all whenever you like",
    ],
    next: "And it can judge looks on you, not on a model",
    tries: [{ label: "See what it learned", href: "/history" }],
  },
  {
    id: "fit",
    icon: ScanSearch,
    title: "Does that Pinterest look suit you?",
    lead: "Everything looks good on a model. Tell Vastr about your colouring and proportions once, then paste any screenshot and get a verdict for you, plus the closest version from your own closet.",
    points: [
      "Build your fit profile from photos, or fill it in by hand",
      "Photos are analysed and never stored",
      "Every part of the profile is editable",
    ],
    next: "Time to try it for real",
    tries: [
      { label: "Check an inspo", href: "/inspiration" },
      { label: "Set up my fit", href: "/fit" },
    ],
  },
  {
    id: "go",
    icon: PartyPopper,
    title: "Pick your first mission",
    lead: "You've seen it all. Pick one and jump in. You can replay this tour anytime with the ? button inside the app.",
    points: [],
  },
];

function Progress({
  step,
  onJump,
}: {
  step: number;
  onJump: (i: number) => void;
}) {
  return (
    <ol className="flex items-center gap-0" aria-label="Tour progress">
      {STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={s.id} className="flex items-center">
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={current ? "step" : undefined}
              className={cn(
                "grid h-6 w-6 place-items-center rounded-full border text-[11px] transition-colors sm:h-7 sm:w-7",
                current && "border-accent bg-accent text-accent-foreground",
                done && "border-accent/40 bg-accent/15 text-accent",
                !current && !done && "border-border bg-card text-muted-foreground"
              )}
            >
              <s.icon className="h-3.5 w-3.5" />
            </button>
            {i < STEPS.length - 1 && (
              <span className="relative mx-0.5 h-0.5 w-2 overflow-hidden rounded bg-border sm:w-5">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-accent"
                  initial={false}
                  animate={{ width: done ? "100%" : "0%" }}
                  transition={{ duration: 0.35 }}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Tour({
  context,
  onClose,
  onNavigate,
}: {
  context: "app" | "landing";
  onClose: (outcome: "finished" | "skipped") => void;
  onNavigate: (href: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  const go = useCallback((to: number) => {
    setStep((from) => {
      const clamped = Math.max(0, Math.min(STEPS.length - 1, to));
      setDirection(clamped >= from ? 1 : -1);
      return clamped;
    });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") go(step + 1);
      if (e.key === "ArrowLeft") go(step - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, step]);

  function leave(href: string) {
    onClose("finished");
    onNavigate(href);
  }

  const tryLabel = (label: string) => (context === "landing" ? `${label} in the demo` : label);

  return (
    <MotionConfig reducedMotion="user">
      <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose(last ? "finished" : "skipped")}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-card outline-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[92vh] sm:w-[min(58rem,calc(100%-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:border sm:border-border sm:shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
              <Progress step={step} onJump={go} />
              <DialogPrimitive.Close className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground">
                {last ? "Close" : "Skip tour"} <X className="h-3.5 w-3.5" />
              </DialogPrimitive.Close>
            </header>

            <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-4 sm:p-6 md:grid-cols-[0.9fr_1.1fr] md:gap-8">
              <div className="order-2 flex flex-col md:order-1">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={current.id}
                    custom={direction}
                    initial={{ opacity: 0, x: 24 * direction }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 * direction, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-1 flex-col"
                  >
                    <p className="text-xs font-medium uppercase tracking-wide text-accent">
                      {step + 1} of {STEPS.length}
                    </p>
                    <DialogPrimitive.Title className="mt-1.5 font-display text-2xl leading-tight sm:text-3xl">
                      {current.title}
                    </DialogPrimitive.Title>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{current.lead}</p>

                    {current.points.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {current.points.map((p, i) => (
                          <motion.li
                            key={p}
                            className="flex gap-2 text-sm"
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.15 + i * 0.1 }}
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            {p}
                          </motion.li>
                        ))}
                      </ul>
                    )}

                    {current.tries && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {current.tries.map((t, i) => (
                          <Button
                            key={t.href}
                            size="sm"
                            variant={i === 0 ? "accent" : "outline"}
                            onClick={() => leave(t.href)}
                          >
                            {tryLabel(t.label)} <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        ))}
                      </div>
                    )}

                    {last && context === "landing" && (
                      <Button className="mt-5 self-start" onClick={() => leave("/home")}>
                        Try the demo <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}

                    {current.next && (
                      <p className="mt-auto pt-5 text-xs text-muted-foreground">
                        Up next: <span className="text-foreground">{current.next}</span>
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="order-1 md:order-2">
                <div className="relative h-[19rem] overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent/10 via-secondary to-card sm:h-[24rem] md:h-[27rem]">
                  <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-accent backdrop-blur">
                    <Sparkles className="h-3 w-3" />
                    {current.id === "welcome" || current.id === "go" ? "Live preview" : "Try it: tap around"}
                  </span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={current.id}
                      className="h-full"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      transition={{ duration: 0.25 }}
                    >
                      {current.id === "welcome" && <WelcomeStage />}
                      {current.id === "add" && <AddStage />}
                      {current.id === "style" && <StyleStage />}
                      {current.id === "chat" && <ChatStage />}
                      {current.id === "learn" && <LearnStage />}
                      {current.id === "fit" && <FitStage />}
                      {current.id === "go" && <MissionsStage onGo={leave} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-6">
              <Button variant="ghost" size="sm" onClick={() => go(step - 1)} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              {last ? (
                <Button onClick={() => onClose("finished")}>
                  {context === "landing" ? "Maybe later" : "Start exploring"}
                </Button>
              ) : (
                <Button onClick={() => go(step + 1)}>
                  {step === 0 ? "Show me" : "Next"} <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </footer>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </MotionConfig>
  );
}
