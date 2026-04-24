import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RadialScore } from "@/components/dashboard/RadialScore";
import { CategoryBars } from "@/components/dashboard/CategoryBars";
import { ProgressChart, type HistoryPoint } from "@/components/dashboard/ProgressChart";
import { RadarBreakdown } from "@/components/dashboard/RadarBreakdown";
import { recommendCareers, type CompetencyScores } from "@/lib/scoring";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [{ title: "Dashboard — Cohort" }],
  }),
});

interface ScoreRow {
  user_id: string;
  overall_score: number;
  technical_score: number;
  soft_skills_score: number;
  academic_score: number;
  projects_score: number;
  extracurriculars_score: number;
  strengths: unknown;
  improvements: unknown;
  major: string | null;
}

interface ProfileRow {
  full_name: string | null;
  university: string | null;
  major: string | null;
  year_of_study: number | null;
}

interface HistoryRow {
  overall_score: number;
  recorded_at: string;
}

function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [myScore, setMyScore] = useState<ScoreRow | null>(null);
  const [allScores, setAllScores] = useState<ScoreRow[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/auth" });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: prof }, { data: mine }, { data: all }, { data: hist }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("competency_scores").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("competency_scores").select("*"),
        supabase
          .from("score_history")
          .select("overall_score, recorded_at")
          .eq("user_id", user.id)
          .order("recorded_at", { ascending: true })
          .limit(20),
      ]);
      setProfile(prof as ProfileRow | null);
      setMyScore(mine as ScoreRow | null);
      setAllScores((all as ScoreRow[] | null) ?? []);
      setHistory((hist as HistoryRow[] | null) ?? []);
      setLoading(false);
    })();
  }, [user]);

  const peerStats = useMemo(() => {
    if (!myScore || allScores.length === 0) return null;
    const sorted = [...allScores]
      .map((r) => Number(r.overall_score))
      .sort((a, b) => a - b);
    const myVal = Number(myScore.overall_score);
    const below = sorted.filter((v) => v < myVal).length;
    const percentile = Math.round((below / sorted.length) * 100);
    const avg = sorted.reduce((s, v) => s + v, 0) / sorted.length;
    return { percentile, total: sorted.length, avg: Math.round(avg * 10) / 10 };
  }, [myScore, allScores]);

  const historyData: HistoryPoint[] = useMemo(
    () =>
      history.map((h) => ({
        date: new Date(h.recorded_at).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        overall: Number(h.overall_score),
      })),
    [history],
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto p-10 annotation">LOADING DASHBOARD…</div>
      </div>
    );
  }

  // Empty state — no score yet
  if (!myScore) {
    return (
      <div className="min-h-screen bg-background">
        <main className="max-w-3xl mx-auto px-6 lg:px-10 py-24 text-center">
          <p className="annotation mb-4">STATUS / NOT CALIBRATED</p>
            <h1 className="text-4xl font-heading font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal to-accent animate-in fade-in duration-500">
              {profile?.full_name || "Student"}
            </h1>
          <p className="text-ink-secondary mb-10 max-w-xl mx-auto">
            Add your skills, projects, and academic info to see your composite
            competency score and start tracking your growth.
          </p>
          <Link
            to="/profile"
            className="glass rounded-xl text-primary-foreground px-6 py-3 text-xs font-medium uppercase tracking-widest hover:bg-white/10 hover:border-primary transition-all duration-300 self-start md:self-end hover:-translate-y-1 shadow-lg"
          >
            Fill in my data →
          </Link>
        </main>
      </div>
    );
  }

  const cs: CompetencyScores = {
    overall: Number(myScore.overall_score),
    technical: Number(myScore.technical_score),
    softSkills: Number(myScore.soft_skills_score),
    academic: Number(myScore.academic_score),
    projects: Number(myScore.projects_score),
    extracurriculars: Number(myScore.extracurriculars_score),
    strengths: (Array.isArray(myScore.strengths) ? myScore.strengths : []) as string[],
    improvements: (Array.isArray(myScore.improvements) ? myScore.improvements : []) as string[],
  };

  const careers = recommendCareers(cs, profile?.major);

  return (
    <div className="min-h-screen">
      <main className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/50 pb-8 mb-10">
          <div>
            <p className="annotation mb-2 text-blueprint">
              IDENTITY / STUDENT PORTFOLIO &middot;{" "}
              {profile?.year_of_study ? `Year ${profile.year_of_study}` : "—"}
            </p>
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              {profile?.full_name || "Student"}
            </h1>
            <p className="text-base text-ink-secondary mt-2">
              {profile?.major || "Undeclared"}
              {profile?.university ? ` · ${profile.university}` : ""}
            </p>
          </div>
          <Link
            to="/profile"
            className="bg-blueprint/10 border border-blueprint/50 text-blueprint px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blueprint hover:text-background hover:shadow-[0_0_20px_var(--color-blueprint)] transition-all duration-300 self-start md:self-end"
          >
            Calibrate Profile
          </Link>
        </header>

        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Left: Composite + recommendations */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="glass rounded-2xl p-8 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 size-48 bg-blueprint/20 blur-3xl rounded-full" />
              <p className="annotation mb-8">STRUCTURAL SUMMARY</p>
              <RadialScore score={cs.overall} />
              <div className="glass rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 shadow-xl animate-in fade-in slide-in-from-bottom-4 delay-150">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-secondary">Peer percentile</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {peerStats ? `Top ${100 - peerStats.percentile}%` : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-secondary">Cohort average</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {peerStats ? peerStats.avg : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-secondary">Cohort size</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {peerStats ? peerStats.total : "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blueprint to-teal text-background p-8 rounded-2xl hover:-translate-y-1 hover:shadow-[0_0_25px_var(--color-blueprint)] transition-all duration-300 relative overflow-hidden shadow-lg shadow-blueprint/20">
              <div className="absolute top-0 right-0 size-32 bg-white/20 blur-2xl rounded-full" />
              <p className="annotation text-background/70 mb-4 mix-blend-overlay font-bold">
                CAREER RECOMMENDATIONS
              </p>
              <ul className="space-y-4">
                {careers.map((c) => (
                  <li key={c} className="flex items-baseline gap-3 text-sm group">
                    <span className="font-mono-alt text-background/50 group-hover:translate-x-1 transition-transform">→</span>
                    <span className="font-bold text-base">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: bars + radar + history + insights */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="glass rounded-2xl p-8 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
              <div className="flex justify-between items-baseline mb-8">
                <p className="annotation">COMPETENCY DISTRIBUTION</p>
                <span className="annotation text-blueprint">REF / 2026-Q1</span>
              </div>
              <CategoryBars
                rows={[
                  { label: "Technical", value: cs.technical },
                  { label: "Soft Skills", value: cs.softSkills },
                  { label: "Academic", value: cs.academic },
                  { label: "Projects", value: cs.projects },
                  { label: "Extracurriculars", value: cs.extracurriculars },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
                <div className="absolute -bottom-10 -left-10 size-32 bg-teal/10 blur-3xl rounded-full" />
                <p className="annotation mb-4">SKILL SHAPE</p>
                <RadarBreakdown
                  data={[
                    { category: "Tech", value: cs.technical },
                    { category: "Soft", value: cs.softSkills },
                    { category: "Academic", value: cs.academic },
                    { category: "Projects", value: cs.projects },
                    { category: "Activities", value: cs.extracurriculars },
                  ]}
                />
              </div>
              <div className="glass rounded-2xl p-6 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 size-32 bg-blueprint/10 blur-3xl rounded-full" />
                <p className="annotation mb-4">GROWTH OVER TIME</p>
                <ProgressChart data={historyData} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InsightCard title="Strengths" items={cs.strengths} accent="blueprint" />
              <InsightCard title="Improvement areas" items={cs.improvements} accent="amber" />
            </div>
          </div>
        </div>

        <footer className="mt-12 border-t border-border/30 pt-6 flex justify-between items-center opacity-60 hover:opacity-100 transition-opacity">
          <span className="annotation">DOC / COHORT-{user?.id.slice(0, 8).toUpperCase()}</span>
          <span className="annotation italic">
            Scoring is rule-based & deterministic — see scoring.ts for the formula.
          </span>
        </footer>
      </main>
    </div>
  );
}

function InsightCard({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: "blueprint" | "amber";
}) {
  return (
    <div
      className={`glass rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 shadow-xl border-l-4 animate-in fade-in slide-in-from-bottom-4 delay-300 ${
        accent === "blueprint" ? "border-l-primary" : "border-l-amber"
      }`}
    >
      <p className={`annotation mb-4 ${accent === "blueprint" ? "text-blueprint" : "text-amber"}`}>
        {title.toUpperCase()}
      </p>
      {items.length === 0 ? (
        <p className="text-sm text-ink-secondary italic">
          Add more data to surface insights.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s} className="text-sm flex items-start gap-3 group">
              <span className={`font-mono-alt text-xs mt-1 transition-transform group-hover:scale-125 ${accent === "blueprint" ? "text-blueprint" : "text-amber"}`}>
                ◆
              </span>
              <span className="text-foreground/90">{s}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}