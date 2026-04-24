-- Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  university TEXT,
  major TEXT,
  year_of_study INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles viewable by owner" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Profiles insertable by owner" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Profiles updatable by owner" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Student data (raw inputs)
CREATE TABLE public.student_data (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  gpa NUMERIC(3,2),
  technical_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  soft_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  projects JSONB NOT NULL DEFAULT '[]'::jsonb,
  certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  extracurriculars JSONB NOT NULL DEFAULT '[]'::jsonb,
  languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  internships INTEGER NOT NULL DEFAULT 0,
  hackathons INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.student_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Student data viewable by owner" ON public.student_data
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Student data insertable by owner" ON public.student_data
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Student data updatable by owner" ON public.student_data
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Competency scores (latest)
CREATE TABLE public.competency_scores (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  technical_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  soft_skills_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  academic_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  projects_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  extracurriculars_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  improvements JSONB NOT NULL DEFAULT '[]'::jsonb,
  major TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.competency_scores ENABLE ROW LEVEL SECURITY;

-- Owner can manage their row; everyone authenticated can read for peer comparison (anonymous, no PII joined)
CREATE POLICY "Scores readable by all authenticated" ON public.competency_scores
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Scores insertable by owner" ON public.competency_scores
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Scores updatable by owner" ON public.competency_scores
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Score history (snapshots for tracking)
CREATE TABLE public.score_history (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score NUMERIC(5,2) NOT NULL,
  technical_score NUMERIC(5,2) NOT NULL,
  soft_skills_score NUMERIC(5,2) NOT NULL,
  academic_score NUMERIC(5,2) NOT NULL,
  projects_score NUMERIC(5,2) NOT NULL,
  extracurriculars_score NUMERIC(5,2) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.score_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "History viewable by owner" ON public.score_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "History insertable by owner" ON public.score_history
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER student_data_updated BEFORE UPDATE ON public.student_data
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER competency_scores_updated BEFORE UPDATE ON public.competency_scores
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();