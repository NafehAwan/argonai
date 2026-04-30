import { createFileRoute, Link } from "@tanstack/react-router";
import { Wand2, Layout, MessageSquare, ArrowRight, Play, Star } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ArgonAI — Build websites by chatting" },
      {
        name: "description",
        content:
          "ArgonAI is your playful AI co-pilot for designing beautiful websites and UI. Chat, preview, and ship — instantly.",
      },
      { property: "og:title", content: "ArgonAI — Build by chatting" },
      { property: "og:description", content: "Your AI co-pilot for websites and beautiful UI." },
    ],
  }),
  component: Landing,
});

const TESTIMONIALS = [
  {
    name: "Maya R.",
    role: "Indie founder",
    quote:
      "I shipped my landing page in one afternoon. Argon felt like pairing with a friend who actually knows CSS.",
  },
  {
    name: "Jordan T.",
    role: "Product designer",
    quote:
      "The live preview is addictive. I prototype 10x faster — and the gradients aren't ugly for once.",
  },
  {
    name: "Sam K.",
    role: "Hackathon enjoyer",
    quote:
      "Won a hackathon with an Argon-built dashboard. Judges thought we had a designer on the team.",
  },
];

function Landing() {
  const { user, loading } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2 btn-press">
          <Logo size={36} className="animate-float" />
          <span className="text-lg font-semibold tracking-tight">
            <span>Argon<span className="text-helium">AI</span></span>
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            to="/pricing"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground sm:inline-block btn-press"
          >
            Pricing
          </Link>
          {loading ? null : user ? (
            <Link
              to="/app"
              className="group inline-flex items-center gap-1.5 rounded-full bg-helium px-4 py-2 text-sm font-medium text-white shadow-helium btn-press"
            >
              Open workspace <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="rounded-full px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground btn-press"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                className="group inline-flex items-center gap-1.5 rounded-full bg-helium px-4 py-2 text-sm font-medium text-white shadow-helium btn-press"
              >
                Get started <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:pt-20">
        <section className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-white/60 px-3 py-1 text-xs font-medium text-foreground/70 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-helium" /> Lighter than air. Faster than code.
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
            Build websites
            <br />
            by <span className="text-helium">chatting.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-foreground/70">
            ArgonAI is your playful AI co-pilot. Describe what you want, watch it appear in a live
            preview, and keep iterating — all from one cozy chat.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={user ? "/app" : "/auth"}
              className="inline-flex items-center gap-2 rounded-full bg-helium px-6 py-3 text-base font-medium text-white shadow-helium btn-press"
            >
              {user ? "Open workspace" : "Start building free"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-6 py-3 text-base font-medium text-foreground backdrop-blur hover:bg-white btn-press"
            >
              See pricing
            </Link>
          </div>
        </section>

        <section className="mt-20 grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: MessageSquare,
              title: "Chat naturally",
              body: "Describe a landing page, a tool, a vibe — Argon gets it.",
            },
            {
              icon: Layout,
              title: "Live preview",
              body: "Generated HTML renders instantly in a floating preview pane.",
            },
            {
              icon: Wand2,
              title: "Saved projects",
              body: "Every chat becomes a project you can come back to anytime.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="glass rounded-3xl p-6 transition hover:-translate-y-0.5 hover:shadow-helium"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-helium text-white shadow-glow">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-foreground/70">{body}</p>
            </div>
          ))}
        </section>

        {/* Demo placeholder */}
        <section className="mt-24">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              See it in action
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-foreground/70">
              Watch Argon turn a single sentence into a polished page in seconds.
            </p>
          </div>
          <div className="relative mx-auto mt-8 max-w-4xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-500 p-1 shadow-helium">
            <div className="relative aspect-video w-full rounded-[calc(2rem-4px)] bg-gradient-to-br from-violet-200 via-pink-200 to-blue-200">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <button
                  className="group grid h-20 w-20 place-items-center rounded-full bg-white/90 shadow-helium transition hover:scale-105"
                  aria-label="Play demo"
                >
                  <Play className="ml-1 h-8 w-8 fill-foreground text-foreground transition group-hover:scale-110" />
                </button>
                <p className="text-sm font-medium text-foreground/70">90 second product tour</p>
              </div>
              <div className="absolute left-4 top-4 flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mt-24">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Loved by builders
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-foreground/70">
              People are already shipping things they couldn't ship before.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="glass flex flex-col rounded-3xl p-6 transition hover:-translate-y-0.5"
              >
                <div className="flex gap-0.5 text-helium">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/80">
                  "{t.quote}"
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-helium text-xs font-semibold text-white">
                    {t.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-foreground/60">{t.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-24">
          <div className="glass relative overflow-hidden rounded-[2rem] p-10 text-center sm:p-14">
            <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-helium/30 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-fuchsia-300/30 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to make something today?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-base text-foreground/70">
                Free to start. No credit card. No setup. Just chat.
              </p>
              <Link
                to="/auth"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-helium px-6 py-3 text-base font-medium text-white shadow-helium transition hover:opacity-95"
              >
                Start building free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white/40 py-6 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 text-xs text-foreground/60">
          <div>© {new Date().getFullYear()} ArgonAI</div>
          <div className="flex gap-4">
            <Link to="/pricing" className="hover:text-foreground">Pricing</Link>
            <Link to="/auth" className="hover:text-foreground">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
