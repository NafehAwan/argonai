import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Mail, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Zalif AI" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [showEmail, setShowEmail] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"google" | "email" | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app" });
    });
  }, [navigate]);

  const signInGoogle = async () => {
    setLoading("google");
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/app",
      });
      if (result.error) {
        toast.error(result.error.message ?? "Google sign-in failed");
        setLoading(null);
        return;
      }
      if (result.redirected) return; // browser will navigate
      navigate({ to: "/app" });
    } catch (e: any) {
      toast.error(e.message ?? "Google sign-in failed");
      setLoading(null);
    }
  };

  const onEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading("email");
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/app" },
        });
        if (error) throw error;
        toast.success("Welcome to Zalif!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/app" });
    } catch (err: any) {
      toast.error(err.message ?? "Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-6 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-2xl bg-helium shadow-helium">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            <span>Zalif<span className="text-helium">AI</span></span>
          </span>
        </Link>

        <div className="glass rounded-3xl p-7 shadow-helium">
          <h1 className="text-2xl font-semibold tracking-tight">
            {showEmail
              ? mode === "signin"
                ? "Welcome back"
                : "Create your account"
              : "Welcome to Zalif"}
          </h1>
          <p className="mt-1 text-sm text-foreground/70">
            {showEmail
              ? "Use your email and password."
              : "Sign in to start building beautiful websites."}
          </p>

          <div className="mt-6 space-y-2">
            <button
              onClick={signInGoogle}
              disabled={loading !== null}
              className="flex w-full items-center justify-center gap-3 rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-white/90 disabled:opacity-60"
            >
              {loading === "google" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>

            {!showEmail && (
              <button
                onClick={() => setShowEmail(true)}
                className="flex w-full items-center justify-center gap-3 rounded-xl border bg-white/60 px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-white/80"
              >
                <Mail className="h-4 w-4" /> Continue with email
              </button>
            )}
          </div>

          {showEmail && (
            <>
              <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-foreground/40">
                <div className="h-px flex-1 bg-border" /> or with email <div className="h-px flex-1 bg-border" />
              </div>
              <form onSubmit={onEmailSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/70">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/70">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="••••••••"
                  />
                </div>
                <button
                  disabled={loading !== null}
                  className="mt-2 w-full rounded-xl bg-helium py-2.5 text-sm font-medium text-white shadow-helium transition hover:opacity-95 disabled:opacity-60"
                >
                  {loading === "email" ? (
                    <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                  ) : mode === "signin" ? (
                    "Sign in"
                  ) : (
                    "Create account"
                  )}
                </button>
              </form>
              <button
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="mt-4 w-full text-center text-sm text-foreground/70 hover:text-foreground"
              >
                {mode === "signin" ? "No account? Sign up" : "Already have an account? Sign in"}
              </button>
            </>
          )}

          <p className="mt-6 text-center text-[11px] text-foreground/50">
            By continuing you agree to Zalif AI's Terms & Privacy.
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.75h3.57c2.08-1.92 3.28-4.74 3.28-8.07z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.75c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.12A6.99 6.99 0 0 1 5.47 12c0-.74.13-1.46.36-2.12V7.04H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.96l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
