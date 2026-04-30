import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Crown, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — ArgonAI" },
      {
        name: "description",
        content: "ArgonAI is free to start. Upgrade to Pro for faster models, unlimited projects and shareable previews.",
      },
    ],
  }),
  component: PricingPage,
});

const FREE = [
  "20 AI messages per day",
  "Up to 5 saved projects",
  "Standard model speed",
  "Live preview",
];

const PRO = [
  "Unlimited AI messages",
  "Unlimited saved projects",
  "Faster model (GPT-5)",
  "Public share links",
  "Priority support",
];

function PricingPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = (email || user?.email || "").trim();
    if (!value) {
      toast.error("Please enter an email");
      return;
    }
    setJoining(true);
    const { error } = await supabase
      .from("pro_waitlist")
      .insert({ email: value, user_id: user?.id ?? null });
    setJoining(false);
    if (error && !/duplicate/i.test(error.message)) {
      toast.error(error.message);
      return;
    }
    setJoined(true);
    toast.success("You're on the list! We'll email you when Pro opens.");
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-helium shadow-helium">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            <span>Argon<span className="text-helium">AI</span></span>
          </span>
        </Link>
        <Link
          to={user ? "/app" : "/auth"}
          className="inline-flex items-center gap-1.5 rounded-full border bg-white/70 px-4 py-2 text-sm font-medium text-foreground hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" /> {user ? "Back to workspace" : "Sign in"}
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-20 pt-6">
        <section className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-white/60 px-3 py-1 text-xs font-medium text-foreground/70 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-helium" /> Simple, friendly pricing
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
            Build for free.
            <br />
            <span className="text-helium">Go further with Pro.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-foreground/70">
            Start without a credit card. Upgrade when you need more horsepower.
          </p>
        </section>

        <section className="mt-12 grid gap-5 sm:grid-cols-2">
          {/* Free */}
          <div className="glass rounded-3xl p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-foreground/60">Free</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-bold tracking-tight">$0</span>
              <span className="text-sm text-foreground/60">forever</span>
            </div>
            <p className="mt-2 text-sm text-foreground/70">
              Perfect for trying ideas and building one-off projects.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {FREE.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-helium" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              to={user ? "/app" : "/auth"}
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl border bg-white/70 px-4 py-2.5 text-sm font-medium hover:bg-white"
            >
              {user ? "Go to workspace" : "Get started free"}
            </Link>
          </div>

          {/* Pro */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-500 p-7 text-white shadow-helium">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80">
                <Crown className="h-3.5 w-3.5" /> Pro
                <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                  Coming soon
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight">$12</span>
                <span className="text-sm text-white/80">/ month</span>
              </div>
              <p className="mt-2 text-sm text-white/80">
                Everything in Free, plus the fast lane.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {PRO.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {joined ? (
                <div className="mt-7 rounded-xl bg-white/15 p-3 text-center text-sm">
                  ✨ You're on the waitlist. We'll be in touch.
                </div>
              ) : (
                <form onSubmit={join} className="mt-7 space-y-2">
                  <input
                    type="email"
                    required
                    value={email || user?.email || ""}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border-0 bg-white/15 px-3 py-2.5 text-sm text-white placeholder-white/60 outline-none ring-1 ring-white/20 focus:ring-2 focus:ring-white/60"
                  />
                  <button
                    disabled={joining}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-foreground shadow transition hover:bg-white/90 disabled:opacity-60"
                  >
                    {joining ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join the waitlist"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto mt-16 max-w-2xl text-center">
          <h2 className="text-xl font-semibold tracking-tight">Questions?</h2>
          <p className="mt-2 text-sm text-foreground/60">
            Pro launches soon. Join the waitlist and you'll get an early-bird discount and full
            unlimited usage from day one.
          </p>
        </section>
      </main>
    </div>
  );
}
