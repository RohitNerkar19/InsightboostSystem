import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Search, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { computeScores, type StudentInputs, type SkillItem, type ProjectItem, type CertificationItem, type ExtracurricularItem } from "@/lib/scoring";
import type { ProfileDataState } from "./profile"; // temporarily export from profile

export const Route = createFileRoute("/my-data")({
  component: MyDataPage,
  head: () => ({
    meta: [{ title: "My Data — InsightBoost" }],
  }),
});

function MyDataPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<ProfileDataState | null>(null);
  const [loading, setLoading] = useState(true);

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

      setData({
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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto p-10 annotation">LOADING DATA…</div>
      </div>
    );
  }

  if (!data || !user) return null;

  return (
    <div className="min-h-screen">
      <main className="max-w-5xl mx-auto px-6 lg:px-10 py-12">
        <header className="border-b border-white/10 pb-6 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="annotation text-primary">SECTION / RAW DATA</p>
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent mt-2">
              My Data
            </h1>
            <p className="text-ink-secondary mt-2 text-sm max-w-xl">
              Clean and structured visibility of your raw profile and academic inputs.
            </p>
          </div>
          <div>
            <button
              onClick={() => navigate({ to: "/profile" })}
              className="glass rounded-xl text-primary-foreground px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white/10 hover:border-primary transition-all duration-300 shadow-lg"
            >
              Edit More Data
            </button>
          </div>
        </header>

        <ViewMode data={data} setData={setData} user={user} />
      </main>
    </div>
  );
}

function ViewMode({ data, setData, user }: { data: ProfileDataState; setData: (d: ProfileDataState) => void; user: any }) {
  const [search, setSearch] = useState("");

  const filterList = (list: any[]) => {
    if (!search) return list;
    const q = search.toLowerCase();
    return list.filter(
      (item) => item.name?.toLowerCase().includes(q) || item.role?.toLowerCase().includes(q)
    );
  };

  const handleSaveName = async (newName: string) => {
    await supabase.from("profiles").update({ full_name: newName }).eq("id", user.id);
    setData({ ...data, fullName: newName });
    toast.success("Name updated successfully!");
  };

  const handleSaveGPA = async (newGPA: string) => {
    const gpaVal = parseFloat(newGPA);
    await supabase.from("student_data").update({ gpa: gpaVal }).eq("user_id", user.id);

    const inputs: StudentInputs = {
      gpa: gpaVal,
      technicalSkills: data.technicalSkills,
      softSkills: data.softSkills,
      projects: data.projects,
      certifications: data.certifications,
      extracurriculars: data.extracurriculars,
      languages: data.languages,
      internships: Number(data.internships) || 0,
      hackathons: Number(data.hackathons) || 0,
    };
    const scores = computeScores(inputs);

    await supabase.from("competency_scores").update({
      overall_score: scores.overall,
      technical_score: scores.technical,
      soft_skills_score: scores.softSkills,
      academic_score: scores.academic,
      projects_score: scores.projects,
      extracurriculars_score: scores.extracurriculars,
      strengths: scores.strengths,
      improvements: scores.improvements,
    }).eq("user_id", user.id);

    await supabase.from("score_history").insert({
      user_id: user.id,
      overall_score: scores.overall,
      technical_score: scores.technical,
      soft_skills_score: scores.softSkills,
      academic_score: scores.academic,
      projects_score: scores.projects,
      extracurriculars_score: scores.extracurriculars,
    });

    setData({ ...data, gpa: newGPA });
    toast.success("CGPA updated successfully!");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass rounded-2xl p-6 md:p-8 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <Search className="w-5 h-5 text-ink-secondary" />
          <input
            type="text"
            placeholder="Filter your data lists..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-foreground placeholder:text-ink-secondary/50 min-w-[300px]"
          />
        </div>
        {search && (
          <span className="annotation text-primary drop-shadow-[0_0_5px_var(--color-primary)]">FILTER ACTIVE</span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <DataCard title="Personal Information">
          <InlineEditRow
            label="Full Name"
            value={data.fullName || ""}
            onSave={handleSaveName}
            validate={(v) => (!v.trim() ? "Name cannot be empty." : null)}
            placeholder="Enter your full name"
          />
          <DataRow label="University" value={data.university || "Not provided"} />
          <DataRow label="Major" value={data.major || "Not provided"} />
          <DataRow label="Year of Study" value={data.yearOfStudy ? `Year ${data.yearOfStudy}` : "Not provided"} />
        </DataCard>

        <DataCard title="Academic Profile">
          <InlineEditRow
            label="CGPA (out of 10)"
            value={data.gpa || ""}
            type="number"
            onSave={handleSaveGPA}
            validate={(v) => {
              const num = parseFloat(v);
              if (isNaN(num)) return "CGPA must be a valid number.";
              if (num < 0 || num > 10) return "CGPA must be between 0 and 10.";
              return null;
            }}
            placeholder="e.g. 8.5"
          />
          <DataRow label="Internships" value={data.internships?.toString() || "0"} />
          <DataRow label="Hackathons" value={data.hackathons?.toString() || "0"} />
        </DataCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <SkillList title="Technical Skills" items={filterList(data.technicalSkills)} />
        <SkillList title="Soft Skills" items={filterList(data.softSkills)} />
        <SkillList title="Languages" items={filterList(data.languages)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DataCard title="Projects">
          <div className="space-y-4">
            {filterList(data.projects).length === 0 ? (
              <p className="text-sm text-ink-secondary italic">No projects found.</p>
            ) : (
              filterList(data.projects).map((p, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                  <span className="font-bold text-foreground/90">{p.name || "Unnamed"}</span>
                  <div className="flex items-center gap-4 mt-2 sm:mt-0 annotation">
                    <span>Complexity: <span className="text-primary">{p.complexity}</span>/5</span>
                    <span>Impact: <span className="text-primary">{p.impact}</span>/5</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </DataCard>

        <DataCard title="Extracurriculars & Leadership">
          <div className="space-y-4">
            {filterList(data.extracurriculars).length === 0 ? (
              <p className="text-sm text-ink-secondary italic">No extracurriculars found.</p>
            ) : (
              filterList(data.extracurriculars).map((e, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                  <div>
                    <span className="font-bold text-foreground/90 block">{e.name || "Unnamed"}</span>
                    <span className="text-xs text-ink-secondary">{e.role || "Member"}</span>
                  </div>
                  <div className="mt-2 sm:mt-0 annotation">
                    <span>Engagement: <span className="text-primary">{e.level}</span>/5</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </DataCard>
      </div>

      <DataCard title="Certifications">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filterList(data.certifications).length === 0 ? (
            <p className="text-sm text-ink-secondary italic">No certifications found.</p>
          ) : (
            filterList(data.certifications).map((c, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <span className="font-medium text-sm text-foreground/90">{c.name || "Unnamed"}</span>
                <span className="annotation">Wt: <span className="text-primary">{c.weight}</span>/5</span>
              </div>
            ))
          )}
        </div>
      </DataCard>
    </div>
  );
}

function EditableDataRow({
  label,
  value,
  onSave,
  type = "text",
  validate,
}: {
  label: string;
  value: string;
  onSave: (val: string) => Promise<void>;
  type?: "text" | "number";
  validate?: (val: string) => string | null;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);
  const [saving, setSaving] = useState(false);

  // Update currentValue if the prop value changes externally
  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const handleSave = async () => {
    if (validate) {
      const error = validate(currentValue);
      if (error) {
        toast.error(error);
        return;
      }
    }
    setSaving(true);
    try {
      await onSave(currentValue);
      toast.success(`${label} updated successfully!`);
      setIsEditing(false);
    } catch (e: any) {
      toast.error(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setCurrentValue(value);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex flex-col sm:flex-row justify-between sm:items-center py-2 border-b border-white/5 last:border-0 gap-3">
        <span className="text-sm font-medium text-ink-secondary">{label}</span>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type={type}
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-40 shadow-inner"
            step={type === "number" ? "0.01" : undefined}
          />
          <button onClick={handleSave} disabled={saving} className="text-xs font-bold text-primary hover:text-primary/80 transition-colors px-3 py-1.5 bg-primary/10 rounded-lg uppercase tracking-wider whitespace-nowrap">
            {saving ? "..." : "Save"}
          </button>
          <button onClick={handleCancel} disabled={saving} className="text-xs font-bold text-ink-secondary hover:text-foreground transition-colors px-3 py-1.5 uppercase tracking-wider whitespace-nowrap">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 group">
      <span className="text-sm font-medium text-ink-secondary">{label}</span>
      <div className="flex items-center gap-4">
        <span className="text-sm font-bold text-foreground">{value || "Not provided"}</span>
        <button
          onClick={() => setIsEditing(true)}
          className="text-[10px] text-primary opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase tracking-widest bg-primary/10 px-2 py-1 rounded-md hover:bg-primary/20"
        >
          Edit
        </button>
      </div>
    </div>
  );
}

function DataCard({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="glass rounded-2xl p-6 shadow-lg border border-white/5 relative">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-6">
        <h2 className="annotation text-primary m-0">{title}</h2>
        {action && <div>{action}</div>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
      <span className="text-sm font-medium text-ink-secondary">{label}</span>
      <span className="text-sm font-bold text-foreground">{value}</span>
    </div>
  );
}

function InlineEditRow({
  label,
  value,
  onSave,
  type = "text",
  validate,
  placeholder,
}: {
  label: string;
  value: string;
  onSave: (val: string) => Promise<void>;
  type?: "text" | "number";
  validate?: (val: string) => string | null;
  placeholder?: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const handleSave = async () => {
    setError(null);
    if (validate) {
      const err = validate(currentValue);
      if (err) {
        setError(err);
        return;
      }
    }
    setSaving(true);
    try {
      await onSave(currentValue);
      setIsEditing(false);
    } catch (e: any) {
      setError(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setCurrentValue(value);
    setError(null);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="py-2 border-b border-white/5 last:border-0 flex flex-col items-end">
        <div className="flex justify-between items-center w-full gap-4">
          <span className="text-sm font-medium text-ink-secondary whitespace-nowrap">{label}</span>
          <div className="flex items-center gap-2 w-full justify-end">
            <input
              type={type}
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              className={`bg-white/5 border ${error ? 'border-destructive focus:border-destructive' : 'border-white/10 focus:border-primary'} rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none text-right w-full max-w-[200px]`}
              step={type === "number" ? "0.01" : undefined}
              placeholder={placeholder}
              disabled={saving}
            />
            <button onClick={handleSave} disabled={saving} className="text-green-400 hover:text-green-300 transition-colors p-1 flex-shrink-0" title="Save">
              <Check size={18} />
            </button>
            <button onClick={handleCancel} disabled={saving} className="text-destructive hover:text-red-400 transition-colors p-1 flex-shrink-0" title="Cancel">
              <X size={18} />
            </button>
          </div>
        </div>
        {error && <span className="text-destructive text-xs mt-1 w-full text-right">{error}</span>}
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 group">
      <span className="text-sm font-medium text-ink-secondary">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-foreground">{value || "Not provided"}</span>
        <button
          onClick={() => setIsEditing(true)}
          className="text-primary hover:text-accent transition-colors opacity-0 group-hover:opacity-100 flex items-center p-1"
          title="Edit"
        >
          <Pencil size={14} />
        </button>
      </div>
    </div>
  );
}

function SkillList({ title, items }: { title: string; items: SkillItem[] }) {
  return (
    <DataCard title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-ink-secondary italic">No entries found.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li key={i} className="flex justify-between items-center group">
              <span className="text-sm text-foreground/90">{item.name || "Unnamed"}</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={`h-1.5 w-4 rounded-full transition-colors ${
                      level <= item.level ? "bg-primary shadow-[0_0_5px_var(--color-primary)]" : "bg-white/10"
                    }`}
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </DataCard>
  );
}
