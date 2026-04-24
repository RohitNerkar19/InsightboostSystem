# Cohort - Student Competency Index & Profile Scoring

**Cohort** is a comprehensive student portfolio and competency scoring web application. It allows students to map their academics, technical skills, projects, and extracurricular activities into a transparent, deterministic competency score. Students can use this score to benchmark their growth, compare their progress against peers in a cohort, and receive tailored career recommendations.

## 🚀 Key Features

*   **Holistic Data Collection:** Users can build a detailed profile by adding their GPA, languages, technical and soft skills (rated 1-5), projects, certifications, hackathons, and extracurriculars.
*   **Rule-Based Competency Scoring:** A deterministic engine calculates scores (out of 100) across 5 categories: Technical, Soft Skills, Academic, Projects, and Extracurriculars, alongside an overall composite score.
*   **Dashboard & Analytics:** A visually engaging dashboard provides radar charts of skill shape, bar charts for competency distribution, and progress tracking over time.
*   **Peer Benchmarking:** Compares a student's overall score with the rest of the cohort anonymously, displaying their percentile and the cohort average.
*   **Career Recommendations:** Recommends potential career paths based on the strongest scoring categories (e.g., Software Engineer, Product Manager, Consultant).
*   **Secure & Private:** User data and scores are heavily protected via Supabase Authentication and PostgreSQL Row-Level Security (RLS) policies.

## 🛠️ Technology Stack

*   **Frontend Framework:** React 19 built with Vite.
*   **Routing:** TanStack Router (File-based routing, robust and type-safe).
*   **Styling:** Tailwind CSS v4, along with headless components from Radix UI.
*   **Backend & Database:** Supabase (PostgreSQL for data storage, Supabase Auth for user identity).
*   **Data Visualization:** Recharts for progress and radar charts.
*   **Icons:** Lucide React.
*   **Languages:** TypeScript.

## 📂 Project Structure

```
.
├── src/
│   ├── components/      # Reusable UI elements, dashboard charts (RadarBreakdown, ProgressChart), and layout pieces (SiteNav)
│   ├── hooks/           # Custom React hooks (e.g., useAuth for managing Supabase authentication state)
│   ├── integrations/    # External service configurations (e.g., Supabase client setup)
│   ├── lib/             # Core logic and utility functions (e.g., scoring.ts which powers the heuristic scoring engine)
│   ├── routes/          # TanStack Router page components (auth.tsx, dashboard.tsx, profile.tsx, index.tsx)
│   ├── styles.css       # Global CSS styles including Tailwind directives
│   └── vite-env.d.ts    # Vite types
├── supabase/
│   └── migrations/      # Database schema definitions and Row-Level Security (RLS) policies
├── package.json         # Project dependencies and npm scripts
├── vite.config.ts       # Vite bundler configuration
└── tsconfig.json        # TypeScript configuration
```

## 🧠 Scoring Engine (`src/lib/scoring.ts`)

The core of Cohort is its deterministic, heuristic-based scoring engine. It avoids black-box AI models in favor of transparent rules:
*   **Technical (30% weight):** Considers the number of technical skills, average proficiency, certifications, and hackathons.
*   **Soft Skills (18% weight):** Analyzes soft skills proficiency and leadership roles in extracurriculars.
*   **Academic (22% weight):** Primarily driven by normalized GPA and language fluency.
*   **Projects (22% weight):** Factors in the count, complexity, and impact of personal projects, as well as internships.
*   **Extracurriculars (8% weight):** Evaluates the number and engagement level of activities, with a boost for leadership roles.

## 🛡️ Database & Security

The database schema is managed via Supabase migrations (`supabase/migrations/`) and consists of:
*   `profiles`: Basic user identity and academic major.
*   `student_data`: Raw inputs related to skills, projects, and achievements.
*   `competency_scores`: The latest computed scores for quick access.
*   `score_history`: Snapshots of historical scores to plot progression charts.

**Row Level Security (RLS)** is strictly enforced:
*   Users can only insert, update, and view their own personal `student_data` and `score_history`.
*   `competency_scores` are readable by authenticated users (anonymously) to allow for cohort-wide aggregations (percentiles/averages) without leaking personally identifiable information (PII).

## 💻 Getting Started

### Prerequisites
*   Node.js (v18+ recommended)
*   Supabase Account & Project

### Setup Instructions

1.  **Install dependencies:**
    ```bash
    npm install
    # or
    bun install
    ```

2.  **Environment Variables:**
    Create a `.env` file at the root of the project and populate it with your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

3.  **Database Migration:**
    Execute the SQL files inside `supabase/migrations/` in your Supabase SQL Editor to set up the tables, functions, and RLS policies.

4.  **Run Development Server:**
    ```bash
    npm run dev
    # or
    bun run dev
    ```
    The application should now be running on `http://localhost:5173`.

## 📜 Scripts

*   `npm run dev`: Starts the local development server.
*   `npm run build`: Builds the app for production deployment.
*   `npm run preview`: Locally preview the production build.
*   `npm run lint`: Runs ESLint for code quality checks.
*   `npm run format`: Formats code using Prettier.
