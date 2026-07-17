-- Create the evaluations table
CREATE TABLE IF NOT EXISTS evaluations (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  idea_text TEXT NOT NULL,
  result JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_public BOOLEAN DEFAULT FALSE
);

-- Index for user history queries
CREATE INDEX IF NOT EXISTS idx_evaluations_user_id ON evaluations(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_created_at ON evaluations(created_at DESC);

-- Enable Row Level Security
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;

-- Policy: users can read their own evaluations
DROP POLICY IF EXISTS "Users can read own evaluations" ON evaluations;
CREATE POLICY "Users can read own evaluations"
  ON evaluations FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: users can insert their own evaluations
DROP POLICY IF EXISTS "Users can insert own evaluations" ON evaluations;
CREATE POLICY "Users can insert own evaluations"
  ON evaluations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: users can update their own evaluations
DROP POLICY IF EXISTS "Users can update own evaluations" ON evaluations;
CREATE POLICY "Users can update own evaluations"
  ON evaluations FOR UPDATE
  USING (auth.uid() = user_id);

-- Allow public read for shared evaluations (by service role)
DROP POLICY IF EXISTS "Public can read shared evaluations" ON evaluations;
CREATE POLICY "Public can read shared evaluations"
  ON evaluations FOR SELECT
  USING (is_public = TRUE);
