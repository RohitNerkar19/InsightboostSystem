import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Cohort — Student Competency Index & Profile Scoring" },
      {
        name: "description",
        content:
          "Map your skills, projects, and academics into a transparent competency score. Track growth and benchmark against peers — built for students.",
      },
      { property: "og:title", content: "Cohort — Student Competency Index" },
      {
        property: "og:description",
        content:
          "Map your skills, projects, and academics into a transparent competency score.",
      },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <main className="blueprint-grid">
        <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-32">
          <div className="max-w-3xl">
            <p className="annotation mb-6">
              REF / 2026 — STUDENT COMPETENCY FRAMEWORK
            </p>
            <h1 className="text-5xl lg:text-7xl font-heading font-semibold tracking-tight leading-[1.05] text-balance">
              Map your skills.{" "}
              <span className="text-blueprint">Measure your growth.</span>{" "}
              Plan your next move.
            </h1>
            <p className="text-lg text-ink-secondary mt-8 max-w-2xl leading-relaxed">
              Cohort turns your academics, technical skills, projects, and
              activities into a transparent competency score — so you can see
              exactly where you stand and what to work on next.
            </p>

            <div className="mt-12 flex flex-wrap gap-4">
              <Link
                to="/auth"
                className="bg-blueprint text-primary-foreground px-8 py-4 text-sm font-medium uppercase tracking-widest hover:bg-ink transition-colors"
              >
                Get my score
              </Link>
              <Link
                to="/dashboard"
                className="border border-border px-8 py-4 text-sm font-medium uppercase tracking-widest hover:border-ink transition-colors"
              >
                View demo dashboard
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {[
                {
                  num: "01",
                  title: "Composite scoring",
                  body: "Five categories — technical, soft skills, academic, projects, and activities — combine into one transparent score from 0 to 100.",
                },
                {
                  num: "02",
                  title: "Progress tracking",
                  body: "Every profile update saves a snapshot, so you can watch your growth velocity month over month.",
                },
                {
                  num: "03",
                  title: "Peer benchmarks",
                  body: "See how your composite score stacks against the anonymous distribution of other students using the platform.",
                },
              ].map((f) => (
                <div key={f.num} className="border-l-2 border-blueprint pl-6">
                  <span className="annotation">{f.num} / FEATURE</span>
                  <h3 className="text-2xl font-heading font-semibold mt-3 mb-3">
                    {f.title}
                  </h3>
                  <p className="text-ink-secondary leading-relaxed">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-border">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 flex justify-between items-center">
            <span className="annotation">DOC / COHORT-2026-001</span>
            <span className="annotation">BUILT FOR STUDENTS</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
