import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  ArrowRight,
  MessageSquare,
  Layers,
  Zap,
  Github,
  Star,
  Command,
  Code2,
  Eye,
  Wand2,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ArgonAI — Build websites by chatting" },
      {
        name: "description",
        content:
          "ArgonAI is an AI co-pilot for shipping beautiful websites. Chat, preview live, and deploy in seconds.",
      },
      { property: "og:title", content: "ArgonAI — Build by chatting" },
      { property: "og:description", content: "Your AI co-pilot for websites and beautiful UI." },
    ],
  }),
  component: Landing,
});

function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 left-1/2 h-[600px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.55),transparent_70%)] blur-3xl" />
      <div className="absolute top-20 -left-40 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(236,72,153,0.45),transparent_70%)] blur-3xl animate-[float-y_8s_ease-in-out_infinite]" />
      <div className="absolute top-40 -right-40 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.4),transparent_70%)] blur-3xl animate-[float-y_10s_ease-in-out_infinite]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(5,4,20,0.6)_60%,#050414)]" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

function Landing() {
  const { user, loading } = useAuth();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050414] text-slate-100">
      <Aurora />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 shadow-[0_0_30px_rgba(168,85,247,0.6)]">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight">
            Argon<span className="bg-gradient-to-r from-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">AI</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 px-1.5 py-1.5 text-sm backdrop-blur md:flex">
          <a href="#features" className="rounded-full px-3 py-1.5 text-slate-300 hover:bg-white/10 hover:text-white">Features</a>
          <a href="#showcase" className="rounded-full px-3 py-1.5 text-slate-300 hover:bg-white/10 hover:text-white">Showcase</a>
          <Link to="/pricing" className="rounded-full px-3 py-1.5 text-slate-300 hover:bg-white/10 hover:text-white">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2">
          {loading ? null : user ? (
            <Link
              to="/app"
              className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-[0_0_30px_rgba(255,255,255,0.2)] transition hover:scale-[1.02]"
            >
              Open workspace <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link to="/auth" className="hidden rounded-full px-3 py-2 text-sm text-slate-300 hover:text-white sm:inline-block">
                Sign in
              </Link>
              <Link
                to="/auth"
                className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:scale-[1.02]"
              >
                Get started <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 mx-auto max-w-6xl px-6">
        <section className="pb-24 pt-16 text-center sm:pt-24">
          <a
            href="#showcase"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur transition hover:bg-white/10"
          >
            <span className="rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-2 py-0.5 text-[10px] font-semibold text-white">NEW</span>
            Live Sandpack preview · multi-file projects
            <ArrowRight className="h-3 w-3" />
          </a>

          <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
            The AI workspace that{" "}
            <span className="bg-gradient-to-r from-fuchsia-300 via-pink-200 to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(236,72,153,0.5)]">
              builds with you
            </span>
            .
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
            Describe an idea. Watch a real React project materialize file by file in a live preview. Iterate in plain English.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={user ? "/app" : "/auth"}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-6 py-3 text-base font-medium text-white shadow-[0_10px_40px_-10px_rgba(168,85,247,0.8)] transition hover:scale-[1.02]"
            >
              <span className="absolute inset-0 -translate-x-full bg-white/20 transition group-hover:translate-x-0" />
              <span className="relative">{user ? "Open workspace" : "Start building free"}</span>
              <ArrowRight className="relative h-4 w-4" />
            </Link>
            <a
              href="https://github.com"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-base font-medium text-slate-200 backdrop-blur transition hover:bg-white/10"
            >
              <Github className="h-4 w-4" /> Star on GitHub
            </a>
          </div>

          {/* 3D preview mockup */}
          <div className="relative mx-auto mt-20 max-w-5xl [perspective:2000px]">
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-2 shadow-[0_30px_120px_-20px_rgba(168,85,247,0.5)] backdrop-blur-xl [transform:rotateX(14deg)_rotateY(-2deg)] transition hover:[transform:rotateX(8deg)_rotateY(0deg)] duration-700">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="rounded-md border border-white/10 bg-black/30 px-3 py-0.5 text-[10px] text-slate-400">
                  argon.app/preview
                </div>
                <div className="flex gap-1 text-[10px] text-slate-400">
                  <span className="rounded bg-white/10 px-2 py-0.5">Preview</span>
                  <span className="rounded px-2 py-0.5">Code</span>
                </div>
              </div>
              <div className="grid grid-cols-12 gap-2 p-2">
                <div className="col-span-4 rounded-lg border border-white/5 bg-black/40 p-3 font-mono text-[10px] leading-relaxed text-slate-400">
                  <div className="mb-2 flex items-center gap-1 text-slate-500"><MessageSquare className="h-3 w-3" /> chat</div>
                  <div className="rounded-md bg-white/5 px-2 py-1.5 text-slate-300">Build a SaaS hero with pricing</div>
                  <div className="mt-2 rounded-md bg-gradient-to-r from-fuchsia-500/20 to-cyan-400/20 px-2 py-1.5">
                    <span className="text-fuchsia-300">▌</span> generating App.tsx…
                  </div>
                </div>
                <div className="col-span-8 overflow-hidden rounded-lg border border-white/5 bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 p-6">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-white/80">Helio · v2.0</div>
                  <div className="mt-2 text-2xl font-bold text-white">Ship pixel-perfect SaaS in hours.</div>
                  <div className="mt-1 text-xs text-white/80">The all-in-one toolkit for indie founders.</div>
                  <div className="mt-3 flex gap-2">
                    <div className="rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-slate-900">Get started</div>
                    <div className="rounded-full border border-white/40 px-3 py-1 text-[10px] font-medium text-white">Demo</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-10 left-1/2 h-40 w-3/4 -translate-x-1/2 rounded-full bg-fuchsia-500/30 blur-3xl" />
          </div>
        </section>

        {/* Logo strip */}
        <section className="border-y border-white/5 py-8">
          <p className="text-center text-xs uppercase tracking-[0.3em] text-slate-500">
            Powering builders at fast-moving teams
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-slate-500">
            {["Helio", "Northwind", "Lumen", "Quartz", "Vextra", "Plume"].map((b) => (
              <span key={b} className="text-lg font-semibold tracking-tight opacity-60">{b}</span>
            ))}
          </div>
        </section>

        {/* Features bento */}
        <section id="features" className="py-24">
          <div className="text-center">
            <span className="text-xs uppercase tracking-[0.3em] text-fuchsia-300">Features</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Everything you need to ship.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-slate-400">
              A real dev environment, glued together by a model that actually understands design.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {/* Big feature */}
            <div className="group relative col-span-3 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-8 backdrop-blur-xl md:col-span-2">
              <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-fuchsia-500/30 blur-3xl transition group-hover:bg-fuchsia-500/40" />
              <Wand2 className="h-6 w-6 text-fuchsia-300" />
              <h3 className="mt-4 text-2xl font-semibold">Multi-file generation</h3>
              <p className="mt-2 max-w-md text-slate-400">
                Argon scaffolds full projects — components, hooks, API stubs, even Supabase clients. Not single-file demos.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-400">
                {["src/App.tsx", "components/Hero.tsx", "lib/supabase.ts", "components/Pricing.tsx", "components/Nav.tsx", "index.html"].map((f) => (
                  <div key={f} className="truncate rounded-md border border-white/5 bg-black/30 px-2 py-1.5">{f}</div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
              <Eye className="h-6 w-6 text-cyan-300" />
              <h3 className="mt-4 text-xl font-semibold">Instant live preview</h3>
              <p className="mt-2 text-sm text-slate-400">In-browser bundling. No waiting on a remote sandbox.</p>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
              <Layers className="h-6 w-6 text-violet-300" />
              <h3 className="mt-4 text-xl font-semibold">Auto deps</h3>
              <p className="mt-2 text-sm text-slate-400">Imports detected and packages injected automatically.</p>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
              <Code2 className="h-6 w-6 text-fuchsia-300" />
              <h3 className="mt-4 text-xl font-semibold">Edit any file</h3>
              <p className="mt-2 text-sm text-slate-400">Tweak code inline or ask Argon to refactor.</p>
            </div>

            <div className="relative col-span-3 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/10 via-violet-500/10 to-fuchsia-500/10 p-8 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div>
                  <Zap className="h-6 w-6 text-amber-300" />
                  <h3 className="mt-3 text-2xl font-semibold">Zero-config Supabase</h3>
                  <p className="mt-2 max-w-md text-slate-400">
                    Auth, database, storage. Already wired into the projects Argon writes for you.
                  </p>
                </div>
                <Link
                  to={user ? "/app" : "/auth"}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-white/20"
                >
                  Try it now <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Showcase */}
        <section id="showcase" className="py-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-cyan-300">Showcase</span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Built in one prompt.</h2>
            </div>
            <div className="hidden items-center gap-1 text-sm text-slate-400 sm:flex">
              <Command className="h-4 w-4" /> Try any of these
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Indie SaaS landing", grad: "from-fuchsia-500 to-violet-600", prompt: "Landing page for a Notion alternative" },
              { title: "Crypto dashboard", grad: "from-cyan-400 to-blue-600", prompt: "Dark dashboard with portfolio cards" },
              { title: "Fashion lookbook", grad: "from-rose-400 to-fuchsia-500", prompt: "Editorial lookbook with horizontal scroll" },
              { title: "AI agent docs", grad: "from-amber-400 to-rose-500", prompt: "Technical docs site with sidebar" },
              { title: "Restaurant page", grad: "from-emerald-400 to-cyan-500", prompt: "Cozy restaurant page with menu" },
              { title: "Conference site", grad: "from-violet-500 to-indigo-600", prompt: "Tech conference with speakers grid" },
            ].map((c) => (
              <div
                key={c.title}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-1 transition hover:-translate-y-1 hover:border-white/20"
              >
                <div className={`aspect-[4/3] w-full rounded-xl bg-gradient-to-br ${c.grad} relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.4),transparent_50%)]" />
                  <div className="absolute bottom-3 left-3 text-xs font-medium text-white/90">{c.title}</div>
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="truncate text-xs text-slate-400">"{c.prompt}"</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-white" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonial spotlight */}
        <section className="py-24">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-10 text-center backdrop-blur-xl sm:p-16">
            <div className="absolute -left-20 top-0 h-60 w-60 rounded-full bg-fuchsia-500/20 blur-3xl" />
            <div className="absolute -right-20 bottom-0 h-60 w-60 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="relative">
              <div className="mx-auto flex w-fit gap-0.5 text-amber-300">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-6 text-2xl font-medium leading-relaxed text-slate-100 sm:text-3xl">
                "Argon feels like pairing with a senior designer who never gets tired. I shipped three landing pages this weekend."
              </p>
              <div className="mt-8 flex items-center justify-center gap-3 text-sm text-slate-400">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-400 font-semibold text-white">M</div>
                <div className="text-left">
                  <div className="font-semibold text-white">Maya R.</div>
                  <div>Indie founder · Helio</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-24">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-fuchsia-600/30 via-violet-600/20 to-cyan-500/30 p-12 text-center backdrop-blur-xl sm:p-20">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1),transparent_60%)]" />
            <div className="relative">
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
                Make something{" "}
                <span className="bg-gradient-to-r from-fuchsia-300 to-cyan-200 bg-clip-text text-transparent">unreal</span>{" "}
                today.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-slate-300">
                Free to start. No credit card. Just chat your way to a finished site.
              </p>
              <Link
                to={user ? "/app" : "/auth"}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-[0_0_50px_rgba(255,255,255,0.3)] transition hover:scale-[1.02]"
              >
                {user ? "Open workspace" : "Start building free"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="grid h-5 w-5 place-items-center rounded-md bg-gradient-to-br from-fuchsia-500 to-cyan-400">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
            © {new Date().getFullYear()} ArgonAI. Built by chatting.
          </div>
          <div className="flex gap-4">
            <Link to="/pricing" className="hover:text-white">Pricing</Link>
            <Link to="/auth" className="hover:text-white">Sign in</Link>
            <a href="#features" className="hover:text-white">Features</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
