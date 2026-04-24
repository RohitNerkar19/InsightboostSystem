/**
 * Rule-based competency scoring engine.
 * Computes scores 0-100 across 5 categories, an overall score, and
 * surfaces the top strengths + improvement areas.
 *
 * Replaces a server-side scikit-learn model with deterministic, transparent
 * heuristics tailored for student profiles.
 */

export type SkillItem = { name: string; level: number }; // level 1-5
export type ProjectItem = { name: string; complexity: number; impact: number }; // 1-5
export type CertificationItem = { name: string; weight: number }; // 1-5
export type ExtracurricularItem = { name: string; role: string; level: number }; // 1-5

export interface StudentInputs {
  gpa?: number | null;
  technicalSkills: SkillItem[];
  softSkills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  extracurriculars: ExtracurricularItem[];
  languages: SkillItem[];
  internships: number;
  hackathons: number;
}

export interface CompetencyScores {
  overall: number;
  technical: number;
  softSkills: number;
  academic: number;
  projects: number;
  extracurriculars: number;
  strengths: string[];
  improvements: string[];
}

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));
const round = (n: number) => Math.round(n * 10) / 10;

function avgLevel(items: { level: number }[]): number {
  if (items.length === 0) return 0;
  return items.reduce((sum, i) => sum + (i.level || 0), 0) / items.length;
}

export function computeScores(input: StudentInputs): CompetencyScores {
  // Technical: count + average proficiency + certifications + hackathons
  const techCount = input.technicalSkills.length;
  const techAvg = avgLevel(input.technicalSkills);
  const certBoost = input.certifications.reduce((s, c) => s + (c.weight || 1) * 2, 0);
  const hackathonBoost = input.hackathons * 4;
  const technical = clamp(
    Math.min(techCount, 12) * 4 + techAvg * 6 + certBoost + hackathonBoost,
  );

  // Soft skills: count + average level + extracurricular leadership
  const softCount = input.softSkills.length;
  const softAvg = avgLevel(input.softSkills);
  const leadershipBoost = input.extracurriculars.filter((e) =>
    /lead|president|captain|head|founder|organiz/i.test(e.role || ""),
  ).length * 6;
  const softSkills = clamp(
    Math.min(softCount, 10) * 5 + softAvg * 8 + leadershipBoost,
  );

  // Academic: GPA-driven (assume 0-4 or 0-10 scale auto-normalized) + languages
  let gpaScore = 0;
  if (input.gpa != null) {
    const normalized = input.gpa > 4 ? input.gpa / 10 : input.gpa / 4; // 0..1
    gpaScore = normalized * 85;
  }
  const langBoost = Math.min(input.languages.length, 4) * 3;
  const academic = clamp(gpaScore + langBoost);

  // Projects: count + complexity + impact + internships
  const projCount = input.projects.length;
  const projComplexity = input.projects.reduce((s, p) => s + (p.complexity || 0), 0);
  const projImpact = input.projects.reduce((s, p) => s + (p.impact || 0), 0);
  const internshipBoost = input.internships * 8;
  const projects = clamp(
    Math.min(projCount, 8) * 5 + projComplexity * 2 + projImpact * 2 + internshipBoost,
  );

  // Extracurriculars: count + level + leadership
  const ecCount = input.extracurriculars.length;
  const ecAvg = avgLevel(input.extracurriculars);
  const extracurriculars = clamp(
    Math.min(ecCount, 8) * 6 + ecAvg * 7 + leadershipBoost,
  );

  // Weighted overall
  const overall = clamp(
    technical * 0.3 +
      softSkills * 0.18 +
      academic * 0.22 +
      projects * 0.22 +
      extracurriculars * 0.08,
  );

  // Strengths & improvements
  const categories: { key: string; label: string; value: number }[] = [
    { key: "technical", label: "Technical Mastery", value: technical },
    { key: "softSkills", label: "Soft Skills", value: softSkills },
    { key: "academic", label: "Academic Performance", value: academic },
    { key: "projects", label: "Project Execution", value: projects },
    { key: "extracurriculars", label: "Leadership & Activities", value: extracurriculars },
  ];
  const sorted = [...categories].sort((a, b) => b.value - a.value);
  const strengths = sorted.slice(0, 2).filter((c) => c.value >= 50).map((c) => c.label);
  const improvements = sorted
    .slice(-3)
    .filter((c) => c.value < 70)
    .map((c) => c.label);

  return {
    overall: round(overall),
    technical: round(technical),
    softSkills: round(softSkills),
    academic: round(academic),
    projects: round(projects),
    extracurriculars: round(extracurriculars),
    strengths,
    improvements,
  };
}

export function recommendCareers(scores: CompetencyScores, major?: string | null): string[] {
  const out: string[] = [];
  if (scores.technical >= 70 && scores.projects >= 60) out.push("Software Engineer");
  if (scores.technical >= 75 && scores.academic >= 70) out.push("ML / Data Engineer");
  if (scores.softSkills >= 65 && scores.projects >= 55) out.push("Product Manager");
  if (scores.academic >= 75 && scores.technical >= 60) out.push("Research Assistant");
  if (scores.softSkills >= 70 && scores.extracurriculars >= 60) out.push("Consultant");
  if (scores.projects >= 70) out.push("Startup Founder");
  if (out.length === 0) out.push("Generalist — keep building your profile");
  if (major && major.length > 0) out.push(`${major} specialist track`);
  return out.slice(0, 4);
}