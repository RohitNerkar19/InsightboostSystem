import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  computeScores,
  type StudentInputs,
  type SkillItem,
  type ProjectItem,
  type CertificationItem,
  type ExtracurricularItem,
} from "@/lib/scoring";

export const Route = createFileRoute("/profile")({
  component: EditProfilePage,
  head: () => ({
    meta: [{ title: "Edit Profile — InsightBoost" }],
  }),
});

const emptyState = {
  fullName: "",
  university: "",
  major: "",
  yearOfStudy: 1,
  gpa: "",
  internships: 0,
  hackathons: 0,
  technicalSkills: [] as SkillItem[],
  softSkills: [] as SkillItem[],
  languages: [] as SkillItem[],
  certifications: [] as CertificationItem[],
  projects: [] as ProjectItem[],
  extracurriculars: [] as ExtracurricularItem[],
};

export type ProfileDataState = typeof emptyState;

function EditProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [s, setS] = useState(emptyState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/auth" });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: profile }, { data: sd }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("student_data").select("*").eq("user_id", user.id).maybeSingle(),
      ]);

      if (profile?.role !== "administrator" && profile?.role !== "admin") {
        navigate({ to: "/dashboard" });
        return;
      }

      setS({
        fullName: profile?.full_name || "",
        university: profile?.university || "",
        major: profile?.major || "",
        yearOfStudy: profile?.year_of_study || 1,
        gpa: sd?.gpa != null ? String(sd.gpa) : "",
        internships: sd?.internships ?? 0,
        hackathons: sd?.hackathons ?? 0,
        technicalSkills: (sd?.technical_skills as SkillItem[]) ?? [],
        softSkills: (sd?.soft_skills as SkillItem[]) ?? [],
        languages: (sd?.languages as SkillItem[]) ?? [],
        certifications: (sd?.certifications as CertificationItem[]) ?? [],
        projects: (sd?.projects as ProjectItem[]) ?? [],
        extracurriculars: (sd?.extracurriculars as ExtracurricularItem[]) ?? [],
      });
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const inputs: StudentInputs = {
        gpa: s.gpa ? parseFloat(s.gpa) : null,
        technicalSkills: s.technicalSkills,
        softSkills: s.softSkills,
        projects: s.projects,
        certifications: s.certifications,
        extracurriculars: s.extracurriculars,
        languages: s.languages,
        internships: Number(s.internships) || 0,
        hackathons: Number(s.hackathons) || 0,
      };
      const scores = computeScores(inputs);

      await supabase.from("profiles").upsert({
        id: user.id,
        full_name: s.fullName,
        university: s.university,
        major: s.major,
        year_of_study: Number(s.yearOfStudy) || 1,
      });

      await supabase.from("student_data").upsert(
        {
          user_id: user.id,
          gpa: inputs.gpa,
          technical_skills: inputs.technicalSkills,
          soft_skills: inputs.softSkills,
          projects: inputs.projects,
          certifications: inputs.certifications,
          extracurriculars: inputs.extracurriculars,
          languages: inputs.languages,
          internships: inputs.internships,
          hackathons: inputs.hackathons,
        },
        { onConflict: "user_id" },
      );

      await supabase.from("competency_scores").upsert(
        {
          user_id: user.id,
          overall_score: scores.overall,
          technical_score: scores.technical,
          soft_skills_score: scores.softSkills,
          academic_score: scores.academic,
          projects_score: scores.projects,
          extracurriculars_score: scores.extracurriculars,
          strengths: scores.strengths,
          improvements: scores.improvements,
          major: s.major,
        },
        { onConflict: "user_id" },
      );

      await supabase.from("score_history").insert({
        user_id: user.id,
        overall_score: scores.overall,
        technical_score: scores.technical,
        soft_skills_score: scores.softSkills,
        academic_score: scores.academic,
        projects_score: scores.projects,
        extracurriculars_score: scores.extracurriculars,
      });

      toast.success("Profile saved successfully!");
      navigate({ to: "/my-data" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Save failed";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto p-10 annotation">LOADING FORM…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <main className="max-w-5xl mx-auto px-6 lg:px-10 py-12">
        <header className="border-b border-white/10 pb-6 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="annotation text-primary">SECTION / CONFIGURATION</p>
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent mt-2">
              Edit Profile
            </h1>
            <p className="text-ink-secondary mt-2 text-sm max-w-xl">
              Update your skills, projects, and academic information to recalculate your composite score.
            </p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => navigate({ to: "/my-data" })}
              className="glass rounded-xl text-primary-foreground px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white/10 hover:border-primary transition-all duration-300 shadow-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-primary/10 border border-primary/50 text-primary px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary hover:text-background hover:shadow-[0_0_20px_var(--color-primary)] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none shadow-lg"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Section title="01" subtitle="Identity">
            <Grid>
              <Field label="Full name">
                <Input value={s.fullName} onChange={(v) => setS({ ...s, fullName: v })} />
              </Field>
              <Field label="University">
                <Input value={s.university} onChange={(v) => setS({ ...s, university: v })} />
              </Field>
              <Field label="Major / Field of study">
                <Input value={s.major} onChange={(v) => setS({ ...s, major: v })} />
              </Field>
              <Field label="Year of study">
                <Input
                  type="number"
                  value={String(s.yearOfStudy)}
                  onChange={(v) => setS({ ...s, yearOfStudy: Number(v) || 1 })}
                />
              </Field>
            </Grid>
          </Section>

          <Section title="02" subtitle="Academic">
            <Grid>
              <Field label="GPA (4.0 or 10.0 scale)">
                <Input
                  type="number"
                  step="0.01"
                  value={s.gpa}
                  onChange={(v) => setS({ ...s, gpa: v })}
                />
              </Field>
              <Field label="Internships completed">
                <Input
                  type="number"
                  value={String(s.internships)}
                  onChange={(v) => setS({ ...s, internships: Number(v) || 0 })}
                />
              </Field>
              <Field label="Hackathons participated">
                <Input
                  type="number"
                  value={String(s.hackathons)}
                  onChange={(v) => setS({ ...s, hackathons: Number(v) || 0 })}
                />
              </Field>
            </Grid>
          </Section>

          <SkillSection
            title="03"
            subtitle="Technical Skills"
            help="e.g. Python, React, SQL — rate proficiency 1–5"
            items={s.technicalSkills}
            onChange={(items) => setS({ ...s, technicalSkills: items })}
          />

          <SkillSection
            title="04"
            subtitle="Soft Skills"
            help="e.g. Communication, Teamwork — rate 1–5"
            items={s.softSkills}
            onChange={(items) => setS({ ...s, softSkills: items })}
          />

          <SkillSection
            title="05"
            subtitle="Languages"
            help="e.g. English, Spanish — rate fluency 1–5"
            items={s.languages}
            onChange={(items) => setS({ ...s, languages: items })}
          />

          <Section title="06" subtitle="Projects">
            <p className="annotation mb-4 text-primary">RATE COMPLEXITY & IMPACT 1–5</p>
            <RepeatList
              items={s.projects}
              empty={{ name: "", complexity: 3, impact: 3 }}
              onChange={(items) => setS({ ...s, projects: items })}
              render={(item, update) => (
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-6">
                    <Input
                      placeholder="Project name"
                      value={item.name}
                      onChange={(v) => update({ ...item, name: v })}
                    />
                  </div>
                  <div className="col-span-3">
                    <RangeInput
                      label="Complexity"
                      value={item.complexity}
                      onChange={(v) => update({ ...item, complexity: v })}
                    />
                  </div>
                  <div className="col-span-3">
                    <RangeInput
                      label="Impact"
                      value={item.impact}
                      onChange={(v) => update({ ...item, impact: v })}
                    />
                  </div>
                </div>
              )}
            />
          </Section>

          <Section title="07" subtitle="Certifications">
            <RepeatList
              items={s.certifications}
              empty={{ name: "", weight: 3 }}
              onChange={(items) => setS({ ...s, certifications: items })}
              render={(item, update) => (
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-9">
                    <Input
                      placeholder="Certification name"
                      value={item.name}
                      onChange={(v) => update({ ...item, name: v })}
                    />
                  </div>
                  <div className="col-span-3">
                    <RangeInput
                      label="Weight"
                      value={item.weight}
                      onChange={(v) => update({ ...item, weight: v })}
                    />
                  </div>
                </div>
              )}
            />
          </Section>

          <Section title="08" subtitle="Extracurriculars & Leadership">
            <RepeatList
              items={s.extracurriculars}
              empty={{ name: "", role: "", level: 3 }}
              onChange={(items) => setS({ ...s, extracurriculars: items })}
              render={(item, update) => (
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-5">
                    <Input
                      placeholder="Activity / club"
                      value={item.name}
                      onChange={(v) => update({ ...item, name: v })}
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      placeholder="Role (e.g. President)"
                      value={item.role}
                      onChange={(v) => update({ ...item, role: v })}
                    />
                  </div>
                  <div className="col-span-3">
                    <RangeInput
                      label="Engagement"
                      value={item.level}
                      onChange={(v) => update({ ...item, level: v })}
                    />
                  </div>
                </div>
              )}
            />
          </Section>

          <div className="sticky bottom-0 glass backdrop-blur-xl border-t border-white/5 py-5 -mx-6 lg:-mx-10 px-6 lg:px-10 mt-12 flex items-center justify-between z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            <span className="annotation text-ink-secondary/70">
              ALL CHANGES STAY PRIVATE TO YOUR ACCOUNT
            </span>
            <div className="flex gap-4">
              <button
                onClick={() => navigate({ to: "/my-data" })}
                className="glass rounded-full text-primary-foreground px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white/10 transition-all duration-300 shadow-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-primary/10 border border-primary/50 text-primary px-8 py-3 rounded-full text-sm font-bold uppercase tracking-widest hover:bg-primary hover:text-background hover:shadow-[0_0_20px_var(--color-primary)] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none shadow-lg"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-2xl p-6 md:p-8 mb-10 relative overflow-hidden group hover:shadow-2xl transition-all duration-500 border border-white/5">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 group-hover:bg-primary/10 transition-colors duration-500" />
      <div className="flex items-baseline gap-3 mb-8 border-b border-white/5 pb-4">
        <span className="annotation text-primary font-bold">{title} /</span>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground/90">{subtitle}</h2>
      </div>
      <div className="relative z-10">{children}</div>
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 group">
      <label className="annotation block text-ink-secondary/90 ml-1 transition-colors group-focus-within:text-primary">{label}</label>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  type = "text",
  step,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  step?: string;
  placeholder?: string;
}) {
  return (
    <input
      type={type}
      step={step}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner placeholder:text-ink-secondary/50"
    />
  );
}

function RangeInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="bg-white/5 p-3 rounded-xl border border-white/5 shadow-inner">
      <div className="flex justify-between annotation mb-2">
        <span className="text-ink-secondary">{label}</span>
        <span className="text-primary font-bold drop-shadow-[0_0_5px_var(--color-primary)]">{value}</span>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
      />
    </div>
  );
}

function SkillSection({
  title,
  subtitle,
  help,
  items,
  onChange,
}: {
  title: string;
  subtitle: string;
  help: string;
  items: SkillItem[];
  onChange: (items: SkillItem[]) => void;
}) {
  return (
    <Section title={title} subtitle={subtitle}>
      <p className="text-sm text-ink-secondary mb-6 italic">{help}</p>
      <RepeatList
        items={items}
        empty={{ name: "", level: 3 }}
        onChange={onChange}
        render={(item, update) => (
          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-12 md:col-span-8">
              <Input
                placeholder="Skill name"
                value={item.name}
                onChange={(v) => update({ ...item, name: v })}
              />
            </div>
            <div className="col-span-12 md:col-span-4">
              <RangeInput
                label="Level"
                value={item.level}
                onChange={(v) => update({ ...item, level: v })}
              />
            </div>
          </div>
        )}
      />
    </Section>
  );
}

function RepeatList<T>({
  items,
  empty,
  onChange,
  render,
}: {
  items: T[];
  empty: T;
  onChange: (items: T[]) => void;
  render: (item: T, update: (next: T) => void) => React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="flex gap-4 items-start group relative">
          <div className="flex-1 bg-white/[0.02] p-4 rounded-xl border border-white/5 transition-colors group-hover:border-white/10 group-hover:bg-white/[0.04]">
            {render(item, (next) => {
              const copy = [...items];
              copy[i] = next;
              onChange(copy);
            })}
          </div>
          <button
            type="button"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="absolute -right-3 -top-3 size-8 rounded-full bg-destructive/10 text-destructive border border-destructive/20 opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-white hover:shadow-[0_0_15px_var(--color-destructive)] flex items-center justify-center z-10"
            aria-label="Remove"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, empty])}
        className="annotation w-full py-4 rounded-xl border border-dashed border-white/20 hover:border-primary hover:text-primary hover:bg-primary/5 hover:shadow-[inset_0_0_20px_rgba(var(--color-primary),0.1)] transition-all font-bold tracking-widest mt-2"
      >
        + Add New Entry
      </button>
    </div>
  );
}