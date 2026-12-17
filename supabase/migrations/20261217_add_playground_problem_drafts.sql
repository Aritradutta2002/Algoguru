-- Per-problem, per-language code drafts for the /playground DSA workspace.
--
-- Local storage is the primary write path (synchronous, always available).
-- This table is the cloud mirror so a signed-in learner gets their drafts back
-- on another device. RLS shape matches 20260826_add_playground_user_tables.sql.

CREATE TABLE IF NOT EXISTS public.playground_problem_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    problem_id TEXT NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, problem_id, language)
);

CREATE INDEX IF NOT EXISTS idx_playground_problem_drafts_user_id
ON public.playground_problem_drafts(user_id);

ALTER TABLE public.playground_problem_drafts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.playground_problem_drafts TO authenticated;

DROP POLICY IF EXISTS "Users can view own playground problem drafts" ON public.playground_problem_drafts;
CREATE POLICY "Users can view own playground problem drafts"
ON public.playground_problem_drafts FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own playground problem drafts" ON public.playground_problem_drafts;
CREATE POLICY "Users can insert own playground problem drafts"
ON public.playground_problem_drafts FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own playground problem drafts" ON public.playground_problem_drafts;
CREATE POLICY "Users can update own playground problem drafts"
ON public.playground_problem_drafts FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own playground problem drafts" ON public.playground_problem_drafts;
CREATE POLICY "Users can delete own playground problem drafts"
ON public.playground_problem_drafts FOR DELETE TO authenticated
USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS update_playground_problem_drafts_updated_at ON public.playground_problem_drafts;
CREATE TRIGGER update_playground_problem_drafts_updated_at
BEFORE UPDATE ON public.playground_problem_drafts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.playground_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    problem_id TEXT NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    verdict TEXT NOT NULL,
    passed INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0,
    runtime_ms INTEGER NOT NULL DEFAULT 0,
    hidden_evaluated BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_playground_submissions_user_problem
ON public.playground_submissions(user_id, problem_id, created_at DESC);

ALTER TABLE public.playground_submissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.playground_submissions TO authenticated;

DROP POLICY IF EXISTS "Users can view own playground submissions" ON public.playground_submissions;
CREATE POLICY "Users can view own playground submissions"
ON public.playground_submissions FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own playground submissions" ON public.playground_submissions;
CREATE POLICY "Users can insert own playground submissions"
ON public.playground_submissions FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own playground submissions" ON public.playground_submissions;
CREATE POLICY "Users can delete own playground submissions"
ON public.playground_submissions FOR DELETE TO authenticated
USING (auth.uid() = user_id);
