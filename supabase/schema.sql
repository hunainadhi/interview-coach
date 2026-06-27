create table profiles (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  job_title text not null,
  job_description text not null,
  resume text,
  research jsonb,
  competencies text[],
  detected_seniority text,
  created_at timestamptz default now()
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  round_type text not null,
  messages jsonb not null,
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  overall_score numeric,
  answer_reviews jsonb,
  strengths text[],
  weaknesses text[],
  priority_areas text[],
  follow_up_questions text[],
  created_at timestamptz default now()
);
