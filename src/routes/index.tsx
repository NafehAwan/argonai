import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Wand2, Layout, MessageSquare, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Helium AI — Build apps and websites by chatting" },
      {
        name: "description",
        content:
          "Helium AI is your playful AI co-pilot for designing apps, websites, and UI. Chat, preview, and ship — instantly.",
      },
      { property: "og:title", content: "Helium AI — Build by chatting" },
      { property: "og:description", content: "Your AI co-pilot for apps, websites and beautiful UI." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-helium shadow-helium">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Helium <span className="text-helium">AI</span>
          </span>
        </div>
        <nav className="flex items-center gap-2">
          <Link
            to="/auth"
            className="rounded-full px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            to="/auth"
            className="group inline-flex items-center gap-1.5 rounded-full bg-helium px-4 py-2 text-sm font-medium text-white shadow-helium transition hover:opacity-95"
          >
            Get started <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:pt-20">
        <section className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-white/60 px-3 py-1 text-xs font-medium text-foreground/70 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-helium" /> Lighter than air. Faster than code.
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
            Build apps & sites
            <br />
            by <span className="text-helium">chatting.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-foreground/70">
            Helium AI is your playful AI co-pilot. Describe what you want, watch it appear in a live
            preview, and keep iterating — all from one cozy chat.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-full bg-helium px-6 py-3 text-base font-medium text-white shadow-helium transition hover:opacity-95"
            >
              Start building free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-6 py-3 text-base font-medium text-foreground backdrop-blur hover:bg-white"
            >
              I already have an account
            </Link>
          </div>
        </section>

        <section className="mt-20 grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: MessageSquare,
              title: "Chat naturally",
              body: "Describe a landing page, a tool, a vibe — Helium gets it.",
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
      </main>
    </div>
  );
}
