export interface VocabEntry {
  id: string;
  user_id?: string;
  term: string;
  type: "word" | "expression";
  simple_meaning: string;
  context_explanation: string;
  example_sentence: string;
  tone: string;
  similar_expressions: string[];
  memory_tip: string;
  raw_ai_response?: Record<string, unknown>;
  bookmarked: boolean;
  known_count: number;
  review_again_count: number;
  last_reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface GeminiExplanation {
  term: string;
  type: "word" | "expression";
  simpleMeaning: string;
  contextExplanation: string;
  exampleSentence: string;
  tone: string;
  similarExpressions: string[];
  memoryTip: string;
}

export interface ExplainRequest {
  term: string;
}

export interface ExplainResponse {
  success: boolean;
  data?: GeminiExplanation;
  error?: string;
  rateLimited?: boolean;
}

export type FilterType = "all" | "words" | "expressions" | "bookmarked";
