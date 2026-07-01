import Link from "next/link";
import { ShieldHalf, ArrowRight, Sparkles, Users, TrendingUp, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Users,
    title: "Build your squad",
    body: "Drag and drop from a 100-player database into 4-3-3, 4-4-2, 3-5-2, or 4-2-3-1 — swap, bench, and reorder freely.",
  },
  {
    icon: TrendingUp,
    title: "Trade on the market",
    body: "Filter by club, position, nationality, and rating. Buy and sell against a live budget with per-club transfer limits.",
  },
  {
    icon: Sparkles,
    title: "Real-time everywhere",
    body: "Firestore keeps your squad in sync instantly across tabs and devices — no refresh, no lost changes.",
  },
  {
    icon: Trophy,
    title: "Track your form",
    body: "A statistics dashboard breaks down squad value, position balance, and club representation at a glance.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background bg-pitch-lines">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <ShieldHalf className="h-7 w-7 text-pitch" />
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            Soccer Fantasy
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div className="animate-slide-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-gold">
            <Sparkles className="h-3.5 w-3.5" /> 100-player database · 4 formations
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
            Draft, drag, and manage your dream squad.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink-muted">
            A premium fantasy team builder for people who think about formations
            in their sleep. Set a budget, scout the transfer market, and lock in
            a starting XI that actually respects squad rules.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/signup">
                Build your team <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/login">I already have a team</Link>
            </Button>
          </div>
        </div>

        <TacticsBoard />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="animate-fade-in">
              <CardContent className="pt-5">
                <Icon className="h-5 w-5 text-pitch" />
                <h3 className="mt-3 font-display text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-ink-faint">
        Soccer Fantasy — a portfolio project built with Next.js, TypeScript, Redux Toolkit &amp; Firebase.
      </footer>
    </div>
  );
}

/** The page's signature element: a simplified tactics board showing a 4-3-3 shape. */
function TacticsBoard() {
  const dots = [
    { x: 50, y: 90 }, // GK
    { x: 15, y: 70 }, { x: 38, y: 74 }, { x: 62, y: 74 }, { x: 85, y: 70 }, // DEF
    { x: 25, y: 45 }, { x: 50, y: 48 }, { x: 75, y: 45 }, // MID
    { x: 20, y: 18 }, { x: 50, y: 14 }, { x: 80, y: 18 }, // FWD
  ];

  return (
    <div className="relative aspect-[4/5] w-full max-w-md justify-self-center overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <rect x="0" y="0" width="100" height="100" fill="#0F1513" />
        <rect x="4" y="4" width="92" height="92" fill="none" stroke="#232D2F" strokeWidth="0.5" />
        <line x1="4" y1="50" x2="96" y2="50" stroke="#232D2F" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="9" fill="none" stroke="#232D2F" strokeWidth="0.5" />
        <rect x="27" y="4" width="46" height="14" fill="none" stroke="#232D2F" strokeWidth="0.5" />
        <rect x="27" y="82" width="46" height="14" fill="none" stroke="#232D2F" strokeWidth="0.5" />

        {dots.map((d, i) => (
          <g key={i} className="animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <circle cx={d.x} cy={d.y} r="3.2" fill="#1FAE6E" opacity="0.9" />
            <circle cx={d.x} cy={d.y} r="5.2" fill="none" stroke="#1FAE6E" strokeWidth="0.4" opacity="0.4" />
          </g>
        ))}
      </svg>
      <div className="absolute bottom-3 left-3 rounded-lg border border-border bg-background/80 px-2.5 py-1 text-[10px] font-medium text-ink-muted backdrop-blur">
        Formation: 4-3-3
      </div>
    </div>
  );
}
