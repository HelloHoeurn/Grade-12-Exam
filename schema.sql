-- Run this once in your Neon Console SQL Editor
CREATE TABLE IF NOT EXISTS exam_submissions (
  id BIGSERIAL PRIMARY KEY,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  student_name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 40),
  violations INTEGER NOT NULL DEFAULT 0,
  time_used TEXT NOT NULL,
  submit_reason TEXT NOT NULL,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_exam_submissions_class ON exam_submissions (class_name);
