"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  Luggage,
  MessageCircle,
  RotateCcw,
  ScanSearch,
  Shirt,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The animated mini-demos inside the intro tour. They run on the same photos as
 * the guest demo wardrobe, so the pieces a visitor meets in step 1 are the ones
 * that turn into outfits in step 2, get chatted about in step 3, and so on.
 * Everything here is scripted: no AI calls, no data read or written.
 */

const PIECES = {
  linen: { src: "/demo/white-linen-shirt.jpg", name: "White linen shirt" },
  tee: { src: "/demo/black-t-shirt.jpg", name: "Black tee" },
  striped: { src: "/demo/striped-tee.jpg", name: "Striped tee" },
  greyShirt: { src: "/demo/grey-button-up-shirt.jpg", name: "Grey shirt" },
  lightJeans: { src: "/demo/light-wash-jeans.jpg", name: "Light jeans" },
  darkJeans: { src: "/demo/dark-wash-jeans.jpg", name: "Dark jeans" },
  whiteSneakers: { src: "/demo/white-sneakers.jpg", name: "White sneakers" },
  blackSneakers: { src: "/demo/black-sneakers.jpg", name: "Black sneakers" },
  loafers: { src: "/demo/black-loafers.jpg", name: "Black loafers" },
  overshirt: { src: "/demo/charcoal-overshirt.jpg", name: "Charcoal overshirt" },
  blazer: { src: "/demo/cream-blazer.jpg", name: "Cream blazer" },
  watch: { src: "/demo/silver-watch.jpg", name: "Silver watch" },
} as const;

type PieceKey = keyof typeof PIECES;

function Tile({
  piece,
  className,
  label = false,
  fill = false,
}: {
  piece: PieceKey;
  className?: string;
  label?: boolean;
  /** Stretch to the grid cell instead of keeping an aspect ratio. */
  fill?: boolean;
}) {
  const p = PIECES[piece];
  return (
    <div className={cn("min-w-0", fill && "h-full")}>
      <div className={cn("overflow-hidden rounded-xl bg-secondary", fill && "h-full", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} alt={p.name} className="h-full w-full object-cover" draggable={false} />
      </div>
      {label && <p className="mt-1 truncate text-[10px] text-muted-foreground">{p.name}</p>}
    </div>
  );
}

function ReplayButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-border bg-card/90 px-2.5 py-1 text-[11px] text-muted-foreground backdrop-blur hover:text-foreground"
    >
      <RotateCcw className="h-3 w-3" /> Replay
    </button>
  );
}

const pop = {
  initial: { opacity: 0, y: 10, scale: 0.92 },
  animate: { opacity: 1, y: 0, scale: 1 },
};

/* ------------------------------------------------------------------ 1. Welcome */

const COLLAGE: { piece: PieceKey; x: string; y: string; rotate: number; w: string }[] = [
  { piece: "blazer", x: "6%", y: "8%", rotate: -8, w: "27%" },
  { piece: "darkJeans", x: "34%", y: "4%", rotate: 4, w: "26%" },
  { piece: "whiteSneakers", x: "62%", y: "10%", rotate: 9, w: "27%" },
  { piece: "linen", x: "10%", y: "46%", rotate: 6, w: "26%" },
  { piece: "loafers", x: "38%", y: "44%", rotate: -5, w: "25%" },
  { piece: "overshirt", x: "64%", y: "48%", rotate: -9, w: "26%" },
];

export function WelcomeStage() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount((n) => (n >= 12 ? 12 : n + 1)), 140);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-full">
      {COLLAGE.map((c, i) => (
        <motion.div
          key={c.piece}
          className="absolute aspect-[3/4] drop-shadow-md"
          style={{ left: c.x, top: c.y, width: c.w }}
          initial={{ opacity: 0, y: -80, rotate: c.rotate * 3, scale: 0.6 }}
          animate={{ opacity: 1, y: [0, -5, 0], rotate: c.rotate, scale: 1 }}
          transition={{
            opacity: { delay: i * 0.12, duration: 0.3 },
            scale: { delay: i * 0.12, type: "spring", stiffness: 200, damping: 14 },
            rotate: { delay: i * 0.12, type: "spring", stiffness: 120, damping: 12 },
            y: {
              delay: i * 0.12 + 0.6,
              duration: 3 + (i % 3) * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <Tile piece={c.piece} className="aspect-[3/4] ring-4 ring-card" />
        </motion.div>
      ))}
      <motion.div
        className="absolute inset-x-0 bottom-3 flex justify-center"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <div className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground shadow-lg">
          <Shirt className="h-3.5 w-3.5" />
          <span className="tabular-nums font-medium">{count}</span> pieces digitised
          <span className="opacity-60">→</span> endless outfits
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2. Add clothes */

const SCANS: { piece: PieceKey; tags: [string, string][] }[] = [
  {
    piece: "linen",
    tags: [["Type", "Shirt"], ["Colour", "White"], ["Material", "Linen"], ["Vibe", "Smart casual"]],
  },
  {
    piece: "darkJeans",
    tags: [["Type", "Jeans"], ["Colour", "Dark blue"], ["Material", "Denim"], ["Vibe", "Casual"]],
  },
  {
    piece: "loafers",
    tags: [["Type", "Loafers"], ["Colour", "Black"], ["Material", "Leather"], ["Vibe", "Smart casual"]],
  },
];

export function AddStage() {
  const [selected, setSelected] = useState(0);
  const scan = SCANS[selected];

  return (
    <div className="flex h-full flex-col gap-3 p-4 pt-12">
      <div className="grid min-h-0 flex-1 grid-cols-[0.8fr_1.2fr] gap-3">
        <div className="relative min-h-0 overflow-hidden rounded-2xl bg-secondary">
          <AnimatePresence mode="wait">
            <motion.img
              key={scan.piece}
              src={PIECES[scan.piece].src}
              alt={PIECES[scan.piece].name}
              className="h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              draggable={false}
            />
          </AnimatePresence>
          {/* the scanner line */}
          <motion.div
            key={`line-${selected}`}
            className="absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_14px_3px] shadow-accent/60"
            initial={{ top: "0%", opacity: 1 }}
            animate={{ top: "100%", opacity: [1, 1, 0] }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          />
        </div>

        <div className="flex min-h-0 flex-col justify-center gap-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-accent">
            Filled in by AI
          </p>
          {scan.tags.map(([k, v], i) => (
            <motion.div
              key={`${selected}-${k}`}
              {...pop}
              transition={{ delay: 0.9 + i * 0.18, type: "spring", stiffness: 260, damping: 18 }}
              className="flex items-center justify-between gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-2.5 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs"
            >
              <span className="text-muted-foreground">{k}</span>
              <span className="flex items-center gap-1 font-medium">
                {v}
                <Check className="h-3 w-3 text-success" />
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="text-[11px] text-muted-foreground">Tap a photo:</span>
        {SCANS.map((s, i) => (
          <button
            key={s.piece}
            type="button"
            onClick={() => setSelected(i)}
            aria-label={`Scan ${PIECES[s.piece].name}`}
            className={cn(
              "h-12 w-10 overflow-hidden rounded-lg ring-2 ring-offset-2 ring-offset-card transition",
              selected === i ? "ring-accent" : "ring-transparent opacity-60 hover:opacity-100"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PIECES[s.piece].src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
        <span className="ml-auto hidden rounded-full bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground sm:inline">
          Drop 50 at once
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3. Style me */

const OCCASIONS: { label: string; pieces: PieceKey[]; why: string }[] = [
  {
    label: "Office",
    pieces: ["greyShirt", "darkJeans", "loafers", "watch"],
    why: "Grey and dark denim stay sharp without trying too hard, and loafers finish it.",
  },
  {
    label: "Date night",
    pieces: ["tee", "blazer", "darkJeans", "blackSneakers"],
    why: "A cream blazer over a plain black tee: dressed up, still relaxed.",
  },
  {
    label: "Weekend",
    pieces: ["striped", "lightJeans", "whiteSneakers", "watch"],
    why: "Stripes and light denim for an easy day. White sneakers keep it fresh.",
  },
  {
    label: "Interview",
    pieces: ["linen", "blazer", "darkJeans", "loafers"],
    why: "Crisp white under a blazer reads polished, and the loafers keep it formal.",
  },
];

export function StyleStage() {
  const [active, setActive] = useState(0);
  const occ = OCCASIONS[active];

  return (
    <div className="flex h-full flex-col gap-3 p-4 pt-12">
      <div className="flex flex-wrap gap-1.5">
        {OCCASIONS.map((o, i) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setActive(i)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              active === i
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-secondary"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={occ.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
          >
            <div className="grid grid-cols-4 gap-2">
              {occ.pieces.map((p, i) => (
                <motion.div
                  key={p}
                  initial={{ opacity: 0, y: 24, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ delay: i * 0.09, type: "spring", stiffness: 240, damping: 18 }}
                >
                  <Tile piece={p} label className="aspect-[3/4]" />
                </motion.div>
              ))}
            </div>
            <motion.p
              className="mt-3 text-xs leading-relaxed text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
            >
              <span className="font-medium text-foreground">Why this: </span>
              {occ.why}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="mt-auto flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Sparkles className="h-3 w-3 text-accent" />
        Built from the weather, the occasion and your taste. Only clothes you own.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ 4. Chat */

const CHAT_PROMPT = "College presentation in the morning, party at night.";

type ChatNote = { from: "you" | "ai"; text: string };

function ChatRun() {
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<"typing" | "thinking" | "reply">("typing");
  const [shoes, setShoes] = useState<"black" | "white">("black");
  const [layer, setLayer] = useState<"blazer" | "overshirt">("blazer");
  const [notes, setNotes] = useState<ChatNote[]>([]);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const speed = 32;
    const id = setInterval(() => setTyped((n) => Math.min(n + 1, CHAT_PROMPT.length)), speed);
    const t1 = setTimeout(() => setPhase("thinking"), CHAT_PROMPT.length * speed + 400);
    const t2 = setTimeout(() => setPhase("reply"), CHAT_PROMPT.length * speed + 1600);
    return () => {
      clearInterval(id);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [phase, notes.length]);

  function refine(kind: "shoes" | "casual") {
    if (kind === "shoes") {
      setShoes((s) => (s === "black" ? "white" : "black"));
      setNotes((n) => [
        ...n,
        { from: "you", text: "Different shoes" },
        { from: "ai", text: "Swapped only the shoes. The rest of your night look stays put." },
      ]);
    } else {
      setLayer((l) => (l === "blazer" ? "overshirt" : "blazer"));
      setNotes((n) => [
        ...n,
        { from: "you", text: "More casual" },
        { from: "ai", text: "Traded the layer and kept everything else." },
      ]);
    }
  }

  const morning: PieceKey[] = ["greyShirt", "darkJeans", "loafers"];
  const night: PieceKey[] = ["tee", layer, "darkJeans", shoes === "black" ? "blackSneakers" : "whiteSneakers"];

  return (
    <div className="flex h-full flex-col pt-11">
      <div ref={scroller} className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-2">
        {phase !== "typing" && (
          <motion.div {...pop} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-xs text-primary-foreground">
            {CHAT_PROMPT}
          </motion.div>
        )}
        {phase === "thinking" && (
          <div className="flex w-fit gap-1 rounded-2xl bg-secondary px-3.5 py-3">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        )}
        {phase === "reply" && (
          <>
            <motion.div {...pop} className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-secondary px-3.5 py-2 text-xs">
              Two moments, so I made two looks.
            </motion.div>
            {[
              { label: "Morning · presentation", pieces: morning, delay: 0.2 },
              { label: "Night · party", pieces: night, delay: 0.5 },
            ].map((look) => (
              <motion.div
                key={look.label}
                {...pop}
                transition={{ delay: look.delay }}
                className="rounded-2xl border border-border bg-card p-2.5"
              >
                <p className="mb-1.5 text-[11px] font-medium">{look.label}</p>
                <div className="flex gap-1.5">
                  {look.pieces.map((p, idx) => (
                    <AnimatePresence mode="popLayout" initial={false} key={idx}>
                      <motion.div
                        key={p}
                        className="w-14 shrink-0"
                        initial={{ opacity: 0, scale: 0.5, rotate: -12 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <Tile piece={p} className="aspect-[3/4]" />
                      </motion.div>
                    </AnimatePresence>
                  ))}
                </div>
              </motion.div>
            ))}
            {notes.map((n, i) => (
              <motion.div
                key={i}
                {...pop}
                className={cn(
                  "w-fit max-w-[90%] rounded-2xl px-3.5 py-2 text-xs",
                  n.from === "you"
                    ? "ml-auto rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-secondary"
                )}
              >
                {n.text}
              </motion.div>
            ))}
          </>
        )}
      </div>

      <div className="space-y-2 border-t border-border bg-card/70 px-4 py-2.5">
        {phase === "reply" && (
          <motion.div {...pop} transition={{ delay: 0.9 }} className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => refine("shoes")}
              className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium hover:bg-secondary"
            >
              Different shoes
            </button>
            <button
              type="button"
              onClick={() => refine("casual")}
              className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium hover:bg-secondary"
            >
              More casual
            </button>
          </motion.div>
        )}
        <div className="min-h-8 rounded-full border border-border bg-background px-3.5 py-2 text-xs text-muted-foreground">
          {phase === "typing" ? (
            <span className="text-foreground">
              {CHAT_PROMPT.slice(0, typed)}
              <span className="ml-px inline-block h-3 w-px translate-y-0.5 animate-pulse bg-foreground" />
            </span>
          ) : (
            "Describe your day, or tell me what to change..."
          )}
        </div>
      </div>
    </div>
  );
}

export function ChatStage() {
  const [run, setRun] = useState(0);
  return (
    <div className="relative h-full">
      <ReplayButton onClick={() => setRun((r) => r + 1)} />
      <ChatRun key={run} />
    </div>
  );
}

/* ------------------------------------------------------------------ 5. Learns */

type TasteKey = "Minimal" | "Smart casual" | "Streetwear" | "Patterns";

const LOOKS: { name: string; pieces: PieceKey[]; tags: TasteKey[] }[] = [
  { name: "Quiet Monday", pieces: ["linen", "darkJeans", "loafers"], tags: ["Minimal", "Smart casual"] },
  { name: "After-class", pieces: ["tee", "overshirt", "blackSneakers"], tags: ["Streetwear"] },
  { name: "Stripe day", pieces: ["striped", "lightJeans", "whiteSneakers"], tags: ["Patterns", "Streetwear"] },
];

const TASTE_START: Record<TasteKey, number> = {
  Minimal: 50,
  "Smart casual": 50,
  Streetwear: 50,
  Patterns: 50,
};

function LearnRun() {
  const [index, setIndex] = useState(0);
  const [taste, setTaste] = useState(TASTE_START);
  const [rated, setRated] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const look = LOOKS[index % LOOKS.length];

  function rate(liked: boolean) {
    setTaste((t) => {
      const next = { ...t };
      for (const tag of look.tags) {
        next[tag] = Math.max(6, Math.min(96, next[tag] + (liked ? 20 : -22)));
      }
      return next;
    });
    setRated((r) => r + 1);
    setNote(
      liked
        ? `Noted. More ${look.tags.join(" + ").toLowerCase()} for you.`
        : `Noted. This ${look.tags[0].toLowerCase()} pairing won't come back.`
    );
    setIndex((i) => i + 1);
  }

  return (
    <div className="flex h-full flex-col gap-3 p-4 pt-12">
      <div className="grid min-h-0 flex-1 grid-cols-[1.15fr_1fr] gap-3">
        <div className="flex flex-col rounded-2xl border border-border bg-card p-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              className="flex flex-1 flex-col justify-center"
              initial={{ opacity: 0, x: 40, rotate: 3 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -40, rotate: -3, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              <p className="mb-2 font-display text-sm">{look.name}</p>
              <div className="grid grid-cols-3 gap-1.5">
                {look.pieces.map((p) => (
                  <Tile key={p} piece={p} className="aspect-[3/4]" />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground">Like this look?</span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.8 }}
              onClick={() => rate(true)}
              aria-label="Like this look"
              className="rounded-full border border-border p-2 hover:bg-success/15 hover:text-success"
            >
              <ThumbsUp className="h-4 w-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.8 }}
              onClick={() => rate(false)}
              aria-label="Not for me"
              className="rounded-full border border-border p-2 hover:bg-destructive/15 hover:text-destructive"
            >
              <ThumbsDown className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-accent">
            What I know about you
          </p>
          {(Object.keys(taste) as TasteKey[]).map((k) => (
            <div key={k}>
              <div className="mb-1 flex justify-between text-[11px]">
                <span>{k}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  className={cn("h-full rounded-full", taste[k] >= 50 ? "bg-accent" : "bg-muted-foreground/50")}
                  animate={{ width: `${taste[k]}%` }}
                  transition={{ type: "spring", stiffness: 140, damping: 18 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="min-h-9 rounded-xl bg-secondary px-3 py-2 text-xs">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={note ?? "idle"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {rated === 0
              ? "Tap 👍 or 👎 on the looks and watch the bars move."
              : rated < 3
                ? note
                : "Tuned from 3 ratings. Tomorrow's look already feels more you."}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function LearnStage() {
  const [run, setRun] = useState(0);
  return (
    <div className="relative h-full">
      <ReplayButton onClick={() => setRun((r) => r + 1)} />
      <LearnRun key={run} />
    </div>
  );
}

/* ------------------------------------------------------------------ 6. Fit */

export function FitStage() {
  const [personal, setPersonal] = useState(false);

  return (
    <div className="flex h-full flex-col gap-3 p-4 pt-12">
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.25fr] gap-3">
        <div className="relative flex flex-col rounded-2xl border border-border bg-card p-3">
          <p className="mb-2 text-[11px] font-medium text-muted-foreground">Pinterest look</p>
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-1.5">
            <div className="row-span-2">
              <Tile piece="blazer" fill />
            </div>
            <Tile piece="darkJeans" fill />
            <Tile piece="whiteSneakers" fill />
          </div>
          <p className="mt-2 text-[11px] italic text-muted-foreground">&ldquo;Quiet luxury fit&rdquo;</p>
          <motion.div
            key={String(personal)}
            className="pointer-events-none absolute inset-x-3 h-0.5 bg-accent shadow-[0_0_14px_3px] shadow-accent/60"
            initial={{ top: "12%", opacity: 1 }}
            animate={{ top: "92%", opacity: [1, 1, 0] }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />
        </div>

        <div className="flex min-h-0 flex-col overflow-y-auto rounded-2xl border border-border bg-card p-3">
          <AnimatePresence mode="wait" initial={false}>
            {personal ? (
              <motion.div
                key="on"
                className="flex-1 space-y-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <span className="inline-block rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-medium text-accent">
                  Works for you, with one tweak
                </span>
                <ul className="space-y-1.5 text-[11px] leading-snug">
                  <li className="flex gap-1.5">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                    Cream sits in your best colours.
                  </li>
                  <li className="flex gap-1.5">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                    Straight jeans suit your proportions.
                  </li>
                  <li className="flex gap-1.5">
                    <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    Tweak: wear the blazer open, not buttoned.
                  </li>
                </ul>
                <p className="pt-1 text-[11px] text-muted-foreground">Closest from your closet:</p>
                <div className="flex gap-1.5">
                  {(["blazer", "darkJeans", "whiteSneakers"] as PieceKey[]).map((p) => (
                    <Tile key={p} piece={p} className="h-12 w-9" />
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="off"
                className="flex-1 space-y-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <span className="inline-block rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  Generic take
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  &ldquo;Looks great! A cream blazer with dark jeans is a classic.&rdquo;
                </p>
                <p className="text-[11px] text-muted-foreground">
                  True for the model. It can&apos;t say whether it suits <em>you</em>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={personal}
        onClick={() => setPersonal((p) => !p)}
        className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-xs"
      >
        <span>
          <span className="font-medium">Use my fit profile</span>
          <span className="block text-[11px] text-muted-foreground">
            Photos are analysed to build it, never stored.
          </span>
        </span>
        <span
          className={cn(
            "relative h-5 w-9 shrink-0 rounded-full transition-colors",
            personal ? "bg-accent" : "bg-muted-foreground/30"
          )}
        >
          <motion.span
            className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow"
            animate={{ left: personal ? 18 : 2 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ 7. Missions */

const MISSIONS = [
  { href: "/wardrobe?add=1", icon: Camera, title: "Add your first clothes", sub: "Photo in, details out" },
  { href: "/home", icon: Sparkles, title: "Get today's look", sub: "Weather-matched, one tap" },
  { href: "/stylist", icon: MessageCircle, title: "Tell it about your day", sub: "Then tweak it by chat" },
  { href: "/inspiration", icon: ScanSearch, title: "Check an inspo on you", sub: "Paste a Pinterest screenshot" },
  { href: "/trips", icon: Luggage, title: "Pack for a trip", sub: "A list from your own closet" },
  { href: "/shop", icon: ShoppingBag, title: "Find what's missing", sub: "Only when a gap is real" },
] as const;

export function MissionsStage({ onGo }: { onGo: (href: string) => void }) {
  return (
    <div className="grid h-full grid-cols-2 content-center gap-2 overflow-y-auto p-3 pt-11 sm:gap-2.5 sm:p-4 sm:pt-12">
      {MISSIONS.map((m, i) => (
        <motion.button
          key={m.href}
          type="button"
          onClick={() => onGo(m.href)}
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: i * 0.08, type: "spring", stiffness: 260, damping: 20 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2.5 text-left hover:border-accent/50 sm:flex-col sm:items-start sm:p-3"
        >
          <span className="shrink-0 rounded-full bg-accent/10 p-2 text-accent">
            <m.icon className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-xs font-medium leading-tight">{m.title}</span>
            <span className="mt-0.5 hidden text-[11px] leading-tight text-muted-foreground sm:block">{m.sub}</span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
