# Interview Coach

AI-powered interview preparation platform that researches any company's interview process and lets you practice with a realistic mock interviewer — then scores every answer so you know exactly where to improve.

## What It Does

Most interview prep is generic. You read the same "top 50 behavioral questions" list regardless of whether you're interviewing at Google or a 20-person startup. Interview Coach changes that.

**1. Auto-Research** — Enter a company name, job title, and paste the job description. The platform searches the web (via Serper/Google) for real interview data: Glassdoor reviews, company career pages, engineering blogs, and recent news. An AI synthesizes everything into a structured profile.

**2. Interview Playbook** — See exactly what to expect:
- Company overview, culture, and core values
- Interview process broken down by round (Phone Screen, Technical, System Design, Behavioral, etc.)
- Common questions organized by category with frequency weights
- Key competencies being evaluated
- Auto-detected seniority level from the job description

**3. Realistic Mock Interviews** — Pick a round type and practice with an AI that acts as a real interviewer:
- Introduces itself with a name and role at the company
- Asks one question at a time with natural follow-ups
- Adjusts difficulty based on the seniority level
- References your resume (if provided) to ask about your specific experiences
- Wraps up naturally with "Do you have any questions for me?"
- No feedback during the interview — just like the real thing

**4. Scored Review** — After the interview, every Q&A pair gets analyzed:
- Score from 1-10 with color coding (green/yellow/red)
- Strengths and specific improvements for each answer
- Sample strong answer at your seniority level
- What the interviewer was actually evaluating
- STAR framework guidance for behavioral questions
- Overall readiness score, priority focus areas, and follow-up questions to practice

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| AI | MiniMax-M3 via Vercel AI SDK |
| Search | Serper API (Google search, free tier) |
| Database | Supabase (PostgreSQL, free tier) |
| Styling | Tailwind CSS |
| Icons | Lucide React |

## Architecture

```
src/
├── app/
│   ├── page.tsx                    # Landing page + job setup form
│   ├── profile/[id]/page.tsx       # Interview playbook & round picker
│   ├── practice/[id]/page.tsx      # Live mock interview (streaming chat)
│   ├── review/[sessionId]/page.tsx # Scored answer review
│   └── api/
│       ├── research/route.ts       # Serper search + AI synthesis
│       ├── chat/route.ts           # Streaming mock interview
│       └── review/route.ts         # Post-interview scoring
├── components/
│   ├── job-setup-form.tsx          # Company/role/JD/resume input
│   ├── profile-overview.tsx        # Company info + values + competencies
│   ├── interview-rounds.tsx        # Visual round timeline
│   ├── question-categories.tsx     # Expandable question lists
│   ├── round-picker.tsx            # Choose which round to practice
│   ├── chat-interface.tsx          # Chat UI with streaming
│   ├── chat-message.tsx            # Message bubbles
│   ├── review-card.tsx             # Per-answer feedback card
│   ├── review-summary.tsx          # Overall score + insights
│   ├── session-list.tsx            # Previous preparations
│   └── ui/                         # Button, Card, Badge, ScoreBadge
└── lib/
    ├── ai.ts                       # MiniMax provider config
    ├── types.ts                    # TypeScript interfaces
    ├── supabase.ts                 # Database client + helpers
    ├── search.ts                   # Serper web search
    └── prompts.ts                  # All system prompts
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [MiniMax](https://platform.minimax.io) API key (for AI)
- A [Serper](https://serper.dev) API key (for web search, free tier: 2,500 queries/month)
- A [Supabase](https://supabase.com) project (for database, free tier)

### 1. Clone and install

```bash
git clone https://github.com/yourusername/interview-coach.git
cd interview-coach
npm install
```

### 2. Set up Supabase

Create a new project at [supabase.com](https://supabase.com), then run this SQL in the SQL Editor:

```sql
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

-- Disable RLS (this is a personal tool with no auth)
alter table profiles disable row level security;
alter table sessions disable row level security;
alter table reviews disable row level security;
```

### 3. Configure environment

Create `.env.local` in the project root:

```env
MINIMAX_API_KEY=your_minimax_api_key
SERPER_API_KEY=your_serper_api_key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## User Flow

```
Landing Page
  │
  ├─ Enter company, job title, job description (+ optional resume)
  │
  ▼
Interview Profile
  │
  ├─ View: company overview, culture, values, interview rounds, question categories
  ├─ Pick a round type to practice (Behavioral, Technical, System Design, etc.)
  │
  ▼
Mock Interview
  │
  ├─ AI introduces itself as an interviewer at the company
  ├─ Asks questions one at a time, follows up naturally
  ├─ No feedback during the interview (realistic mode)
  ├─ Wraps up with "Do you have any questions for me?"
  ├─ Click "End Interview" when done
  │
  ▼
Review Page
  │
  ├─ Overall readiness score (1-10)
  ├─ Per-answer breakdown: score, strengths, improvements, sample answer
  ├─ STAR guidance for behavioral questions
  ├─ Priority areas to focus on
  └─ Follow-up questions to practice next
```

## Key Design Decisions

- **Separate interview and review modes** — The AI stays in character during the mock interview with zero feedback, just like a real interview. All coaching happens afterward on the review page.
- **Auto-detected seniority** — The AI infers junior/mid/senior/staff from job description keywords and adjusts question difficulty and expected answer depth accordingly.
- **Real search data** — Serper provides Google search results (Glassdoor, company career pages, engineering blogs) so the prep is company-specific, not generic.
- **Optional resume** — When provided, the AI references your specific experiences during behavioral questions, making practice more realistic.
- **Natural interview arc** — The AI decides when to wrap up (after 5-7 main questions with follow-ups), ending with "any questions for me?" rather than an abrupt stop.

## License

MIT
