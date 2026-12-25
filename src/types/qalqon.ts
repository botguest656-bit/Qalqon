export type LangCode = 'uz-latn' | 'uz-cyrl' | 'ru' | 'en';

export type UserRole = 'GUEST' | 'USER' | 'ADMIN' | 'OWNER';

export type PageId =
  | 'home'
  | 'topics'
  | 'tickets'
  | 'exam'
  | 'encyclopedia'
  | 'study'
  | 'dashboard'
  | 'admin';

export type SectionKey = 'COMBAT' | 'SPIRITUAL' | 'LOGIC' | 'MATH' | 'PHYSICS';

export type TicketFormat = 'Q25' | 'Q50' | 'Q100';

export type TicketSplitMode = 'full100' | 'split50' | 'split25';

export type QuestionStatus = 'approved' | 'pending' | 'rejected';

export interface Question {
  id: string;
  text: string;
  type: 'single';
  options: string[];
  answer: string;
  aliases: string[];
  rejected: string[];
  topic: string;
  section: SectionKey;
  difficulty: number;
  status: QuestionStatus;
  confidence: number;
  explanation: string;
  source: string;
}

export interface TopicMeta {
  id: string;
  section: SectionKey;
  desc: string;
  factSummary: string;
  keyFacts: string[];
}

export interface ReconciliationRow {
  cluster: string;
  variants: string;
  chosen: string;
  tier: string;
  reason: string;
}

export interface EncyclopediaEntry {
  slug: string;
  cat: string;
  title: string;
  desc: string;
  ttx: [string, string][];
  facts: string[];
  source: string;
  relatedTopic: string;
}

export interface ExamHistoryEntry {
  date: string;
  mode: string;
  score: number;
  total: number;
  pct: number;
  sections: Partial<Record<SectionKey, { c: number; t: number }>>;
}

export interface AdminMember {
  email: string;
  name: string;
  role: 'ADMIN';
  addedBy?: string;
}

export interface ApprovedUserRecord {
  email: string;
  name: string;
  unit?: string;
  addedBy?: string;
}

export interface AccessRequestRecord {
  id: string;
  email: string;
  fullName: string;
  unit?: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: string;
}

export interface AuditEntry {
  ts: string;
  actor: string;
  action: string;
  detail: string;
}

export interface ReportEntry {
  id: string;
  qId: string;
  reason: string;
  status: string;
}

export interface SrsRecord {
  dueDays: number;
  updated: number;
}

export interface AppState {
  lang: LangCode;
  previewRole: UserRole | null; // Only honored for actual owner botguest656@gmail.com
  xp: number;
  streak: number;
  bookmarks: string[];
  mistakes: string[];
  notes: Record<string, string>;
  history: ExamHistoryEntry[];
  customQuestions: Question[];
  moderatedOverrides: Record<string, QuestionStatus>;
  admins: AdminMember[];
  audit: AuditEntry[];
  reports: ReportEntry[];
  srs: Record<string, SrsRecord>;
}

export interface ExamSession {
  active: boolean;
  items: Question[];
  title: string;
  instant: boolean;
  idx: number;
  answers: Record<number, string>;
  flagged: Record<number, boolean>;
  remaining: number;
  finished: boolean;
  timeSpent: Record<number, number>;
}
