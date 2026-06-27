export interface JobSetup {
  id: string;
  company: string;
  jobTitle: string;
  jobDescription: string;
  resume?: string;
  createdAt: string;
}

export interface InterviewRound {
  name: string;
  format: string;
  description: string;
  tips: string[];
}

export interface QuestionCategory {
  category: string;
  questions: string[];
  weight: number;
}

export interface CompanyResearch {
  overview: string;
  culture: string[];
  values: string[];
  interviewProcess: InterviewRound[];
  commonQuestions: QuestionCategory[];
  sources: string[];
}

export interface InterviewProfile {
  id: string;
  company: string;
  jobTitle: string;
  jobDescription: string;
  resume?: string;
  research: CompanyResearch;
  competencies: string[];
  detectedSeniority: string;
  createdAt: string;
}

export interface AnswerReview {
  questionText: string;
  userAnswer: string;
  score: number;
  strengths: string[];
  improvements: string[];
  sampleAnswer: string;
  interviewerLookingFor: string;
  starGuidance?: string;
}

export interface SessionReview {
  id: string;
  sessionId: string;
  overallScore: number;
  answerReviews: AnswerReview[];
  strengths: string[];
  weaknesses: string[];
  priorityAreas: string[];
  followUpQuestions: string[];
  createdAt: string;
}

export interface PracticeSession {
  id: string;
  profileId: string;
  roundType: string;
  messages: ChatMessage[];
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface SearchResult {
  title: string;
  snippet: string;
  link: string;
}
