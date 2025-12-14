export interface Annotation {
  quote: string;
  type: 'grammar' | 'vocabulary' | 'style';
  suggestion: string;
  explanation: string;
  severity: 'high' | 'medium' | 'low';
}

export interface AnalysisDimensions {
  grammar: number;
  vocabulary: number;
  coherence: number;
  argumentation: number;
}

export interface AnalysisResult {
  transcription: string;
  overallScore: number; // 0-100
  overallComment: string;
  dimensions: AnalysisDimensions;
  annotations: Annotation[];
  improvedVersion: string;
}

export type RewriteStyle = 'Academic' | 'Simple' | 'Professional' | 'Creative';

export interface RewriteResult {
  rewrittenText: string;
  keyChanges: string[];
  style: RewriteStyle;
}

export enum InputPhase {
  EMPTY = 'EMPTY',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  EDITOR = 'EDITOR',
  ANALYZING = 'ANALYZING'
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  preview: string;
  score: number;
  originalText: string;
  analysisResult: AnalysisResult;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
}

export type FeedbackTab = 'dashboard' | 'rewrite' | 'tutor' | 'logic';

export interface LogicIssue {
  quote: string;
  flawType: string;
  explanation: string;
  improvement: string;
  searchKeywords: string[];
}

export interface LogicAnalysisResult {
  issues: LogicIssue[];
  generalFeedback: string;
}

export interface UserSettings {
  apiKey: string;
  baseUrl: string;
}