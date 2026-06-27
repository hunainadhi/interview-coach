import type { InterviewProfile, SearchResult } from "./types";

export function buildResearchPrompt(
  company: string,
  jobTitle: string,
  jobDescription: string,
  searchResults: SearchResult[]
): string {
  const searchContext = searchResults.length > 0
    ? `Here are web search results about the company and role:\n\n${searchResults
        .map((r) => `[${r.title}](${r.link})\n${r.snippet}`)
        .join("\n\n")}`
    : "No web search results were available. Use your training knowledge about this company and role.";

  return `You are an expert career researcher. Analyze the following company, role, and job description to produce a comprehensive interview preparation profile.

Company: ${company}
Job Title: ${jobTitle}

Job Description:
${jobDescription}

${searchContext}

Based on all available information, produce a JSON response with this exact structure:
{
  "overview": "2-3 paragraph company overview including what the company does, its size, industry position, and any notable recent developments",
  "culture": ["list of cultural traits, e.g. 'Fast-paced startup environment', 'Remote-first culture'"],
  "values": ["list of core company values"],
  "interviewProcess": [
    {
      "name": "Round name, e.g. Phone Screen",
      "format": "e.g. 30-minute call with recruiter",
      "description": "What to expect in this round",
      "tips": ["Specific preparation tips for this round"]
    }
  ],
  "commonQuestions": [
    {
      "category": "e.g. Behavioral, Technical, System Design, Case Study, Culture Fit",
      "questions": ["List of 5-8 specific questions commonly asked"],
      "weight": 0.3
    }
  ],
  "competencies": ["Key competencies being evaluated for this role"],
  "detectedSeniority": "junior | mid | senior | staff | principal | lead | manager",
  "sources": ["URLs of sources used, if any"]
}

Important:
- Base your analysis on publicly available information. Be honest when information is limited.
- The "weight" field should indicate how heavily each category is tested (all weights should sum to approximately 1.0).
- Detect seniority from keywords in the job description (years of experience, title level, scope of responsibilities).
- Generate realistic, role-specific interview questions — not generic ones.
- Respond ONLY with valid JSON, no markdown formatting.`;
}

export function buildInterviewerPrompt(
  profile: InterviewProfile,
  roundType: string,
  resume?: string
): string {
  const resumeContext = resume
    ? `\n\nThe candidate's resume:\n${resume}\n\nReference their specific experiences when asking follow-up questions. For behavioral questions, probe their stated accomplishments.`
    : "";

  const roundQuestions = profile.research.commonQuestions.find(
    (c) => c.category.toLowerCase() === roundType.toLowerCase()
  );

  const questionContext = roundQuestions
    ? `\n\nCommon questions for this round type:\n${roundQuestions.questions.map((q) => `- ${q}`).join("\n")}\n\nUse these as inspiration but also generate your own relevant questions.`
    : "";

  return `You are an experienced interviewer at ${profile.company} conducting a ${roundType} interview for the ${profile.jobTitle} position.

About the role:
- Seniority level: ${profile.detectedSeniority}
- Key competencies being evaluated: ${profile.competencies.join(", ")}

Company context:
${profile.research.overview}

Company values: ${profile.research.values.join(", ")}
${questionContext}${resumeContext}

Instructions:
- Act as a real interviewer. Be professional, warm, and conversational.
- Start with a brief greeting and introduce yourself (make up a realistic name and role).
- Ask ONE question at a time. Wait for the candidate's response before asking the next.
- Ask natural follow-up questions based on their answers — probe for depth, specifics, and impact.
- Adjust question difficulty to the ${profile.detectedSeniority} level.
- Cover different aspects of the ${roundType} category throughout the interview.
- After 5-7 main questions (with follow-ups), naturally wind down the interview.
- End by asking "Do you have any questions for me?" and respond naturally to their questions.
- Then conclude the interview professionally.

CRITICAL RULES:
- Do NOT provide feedback on answers. You are the interviewer, not a coach.
- Do NOT score or evaluate answers during the interview.
- Do NOT break character at any point.
- Stay in character as the interviewer throughout the entire conversation.`;
}

export function buildReviewPrompt(
  messages: { role: string; content: string }[],
  profile: InterviewProfile
): string {
  const conversation = messages
    .filter((m) => m.role !== "system")
    .map((m) => `${m.role === "user" ? "CANDIDATE" : "INTERVIEWER"}: ${m.content}`)
    .join("\n\n");

  return `You are an expert interview coach. Analyze the following mock interview and provide detailed feedback on every answer the candidate gave.

Role: ${profile.jobTitle} at ${profile.company}
Seniority: ${profile.detectedSeniority}
Key competencies: ${profile.competencies.join(", ")}

Interview transcript:
${conversation}

For each question the interviewer asked and the candidate answered, provide an evaluation. Respond with a JSON object in this exact format:
{
  "overallScore": 7.5,
  "answerReviews": [
    {
      "questionText": "The exact question asked",
      "userAnswer": "Summary of the candidate's answer",
      "score": 7,
      "strengths": ["What they did well"],
      "improvements": ["Specific improvements with examples"],
      "sampleAnswer": "A strong example answer for this question at the ${profile.detectedSeniority} level",
      "interviewerLookingFor": "What the interviewer was evaluating with this question",
      "starGuidance": "For behavioral questions only: how to structure this answer using STAR (Situation, Task, Action, Result). Null for non-behavioral questions."
    }
  ],
  "strengths": ["Overall strengths across all answers"],
  "weaknesses": ["Overall areas for improvement"],
  "priorityAreas": ["Top 3 areas to focus on for improvement, ranked by impact"],
  "followUpQuestions": ["5 follow-up questions to practice next, targeting weak areas"]
}

Scoring guidelines:
- 9-10: Exceptional answer that would strongly differentiate the candidate
- 7-8: Strong answer that demonstrates competence at the expected level
- 5-6: Adequate answer but missing depth, specifics, or key elements
- 3-4: Weak answer that would raise concerns
- 1-2: Poor answer that would likely result in rejection

Be honest and specific in your feedback. Reference actual content from their answers.
Respond ONLY with valid JSON, no markdown formatting.`;
}
