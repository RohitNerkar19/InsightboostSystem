import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({
    meta: [
      { title: "Sign in — Cohort" },
      { name: "description", content: "Sign in or create an account to get your competency score." },
    ],
  }),
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { full_name: fullName },
          },
        });
        if (err) throw err;
        
        // Supabase returns a user but no session if email confirmation is required
        if (data.user && !data.session) {
          setError("Registration successful! Please check your email to confirm your account.");
          return;
        }

        navigate({ to: "/dashboard" });
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate({ to: "/dashboard" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen blueprint-grid flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-card border border-border p-10">
        <Link to="/" className="annotation hover:text-ink transition-colors">
          ← BACK TO HOME
        </Link>

        <h1 className="font-heading text-3xl font-semibold mt-6 mb-2 tracking-tight">
          {mode === "signin" ? "Welcome back" : "Create your profile"}
        </h1>
        <p className="text-ink-secondary text-sm mb-8">
          {mode === "signin"
            ? "Sign in to see your competency score."
            : "Get your first composite score in under 2 minutes."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === "signup" && (
            <div>
              <label className="annotation block mb-2">Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-blueprint transition-colors"
              />
            </div>
          )}
          <div>
            <label className="annotation block mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-blueprint transition-colors"
            />
          </div>
          <div>
            <label className="annotation block mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-blueprint transition-colors"
            />
          </div>

          {error && (
            <div className="border border-destructive/40 bg-destructive/5 text-destructive text-sm px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-blueprint text-primary-foreground py-4 text-sm font-medium uppercase tracking-widest hover:bg-ink transition-colors disabled:opacity-50"
          >
            {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-border text-center">
          <button
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            className="text-sm text-ink-secondary hover:text-ink transition-colors"
          >
            {mode === "signin"
              ? "No account yet? Create one →"
              : "← Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}