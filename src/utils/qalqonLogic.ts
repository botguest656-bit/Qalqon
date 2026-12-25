import {
  BLUEPRINTS,
  RANKS,
  RECONCILIATION_REPORT,
  SECTION_ORDER,
  SECTIONS,
  STORAGE_KEY,
  createInitialState,
} from '../data/seed';
import type {
  AdminMember,
  AppState,
  ExamHistoryEntry,
  Question,
  ReconciliationRow,
  SectionKey,
  TicketFormat,
  TicketSplitMode,
  UserRole,
} from '../types/qalqon';

export function getApprovedQuestions(questions: Question[]): Question[] {
  return questions.filter((q) => q.status === 'approved');
}

export function getPendingQuestions(questions: Question[]): Question[] {
  return questions.filter((q) => q.status === 'pending');
}

export function applyGuestLimit(items: Question[], role: UserRole): { pool: Question[]; truncated: boolean } {
  if (role === 'GUEST' && items.length > 10) {
    return { pool: items.slice(0, 10), truncated: true };
  }
  return { pool: items, truncated: false };
}

/**
 * Legacy blueprint helper for custom/quick tickets.
 */
export function buildTicketItems(questions: Question[], format: TicketFormat): Question[] {
  const bp = BLUEPRINTS[format];
  const approved = getApprovedQuestions(questions);
  const ordered: Question[] = [];

  for (const sec of SECTION_ORDER) {
    const secPool = approved.filter((q) => q.section === sec);
    const need = bp[sec];
    if (secPool.length === 0) continue;
    for (let i = 0; i < need; i++) {
      ordered.push(secPool[i % secPool.length]);
    }
  }

  return ordered;
}

/**
 * Builds the exact 100-question Ticket #1..#100 with zero overlap across tickets
 * using strict proportions: 40 Combat, 20 Spiritual, 20 Logic, 10 Math, 10 Physics.
 * Supports splitting into:
 * - full100: all 100 questions (part=1)
 * - split50: part 1 (#1-50) or part 2 (#51-100)
 * - split25: part 1 (#1-25), part 2 (#26-50), part 3 (#51-75), part 4 (#76-100)
 */
export function buildNumberedTicket100(
  questions: Question[],
  ticketNum: number,
  splitMode: TicketSplitMode = 'full100',
  part = 1
): Question[] {
  const clampedTicket = Math.max(1, Math.min(100, Math.floor(ticketNum)));
  const zeroIdx = clampedTicket - 1;
  const approved = getApprovedQuestions(questions);
  const bp = BLUEPRINTS.Q100;

  const full100: Question[] = [];
  for (const sec of SECTION_ORDER) {
    const secPool = approved.filter((q) => q.section === sec);
    const need = bp[sec];
    if (secPool.length === 0) continue;
    const start = (zeroIdx * need) % secPool.length;
    for (let i = 0; i < need; i++) {
      full100.push(secPool[(start + i) % secPool.length]);
    }
  }

  if (splitMode === 'split50') {
    const p = part === 2 ? 1 : 0;
    return full100.slice(p * 50, (p + 1) * 50);
  }
  if (splitMode === 'split25') {
    const p = Math.max(0, Math.min(3, part - 1));
    return full100.slice(p * 25, (p + 1) * 25);
  }
  return full100;
}

export function getTicketDurationMinutes(format: TicketFormat): number {
  if (format === 'Q100') return 90;
  if (format === 'Q50') return 45;
  return 25;
}

export function getSplitDurationMinutes(splitMode: TicketSplitMode): number {
  if (splitMode === 'split50') return 45;
  if (splitMode === 'split25') return 25;
  return 90;
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export interface ExamResultSummary {
  correct: number;
  total: number;
  pct: number;
  passed: boolean;
  xpEarned: number;
  breakdown: Partial<Record<SectionKey, { c: number; t: number }>>;
  wrongItems: Question[];
}

export function computeExamResults(
  items: Question[],
  answers: Record<number, string>
): ExamResultSummary {
  let correct = 0;
  const breakdown: Partial<Record<SectionKey, { c: number; t: number }>> = {};
  const wrongItems: Question[] = [];

  items.forEach((q, idx) => {
    const entry = breakdown[q.section] ?? { c: 0, t: 0 };
    entry.t += 1;
    if (answers[idx] === q.answer) {
      correct += 1;
      entry.c += 1;
    } else {
      wrongItems.push(q);
    }
    breakdown[q.section] = entry;
  });

  const total = items.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = pct >= 70;
  const xpEarned = correct * 10 + (passed ? 50 : 10);

  return { correct, total, pct, passed, xpEarned, breakdown, wrongItems };
}

export function computeTopicMastery(
  approved: Question[],
  mistakes: string[],
  topicId: string
): { count: number; pct: number } {
  const items = approved.filter((q) => q.topic === topicId);
  if (items.length === 0) return { count: 0, pct: 0 };
  const wrongInTopic = items.filter((q) => mistakes.includes(q.id)).length;
  const pct = Math.max(25, Math.round(((items.length - wrongInTopic) / items.length) * 100));
  return { count: items.length, pct };
}

export interface DashboardStats {
  avgPct: number;
  sectionStats: Record<SectionKey, { c: number; t: number; pct: number }>;
  weakestSections: { section: SectionKey; label: string; pct: number }[];
  trendData: { name: string; pct: number; score: string }[];
  barData: { section: SectionKey; name: string; pct: number; color: string }[];
}

export function computeDashboardStats(history: ExamHistoryEntry[]): DashboardStats {
  const avgPct =
    history.length > 0
      ? Math.round(history.reduce((sum, h) => sum + h.pct, 0) / history.length)
      : 0;

  const raw: Record<SectionKey, { c: number; t: number }> = {
    COMBAT: { c: 0, t: 0 },
    SPIRITUAL: { c: 0, t: 0 },
    LOGIC: { c: 0, t: 0 },
    MATH: { c: 0, t: 0 },
    PHYSICS: { c: 0, t: 0 },
  };

  history.forEach((h) => {
    SECTION_ORDER.forEach((sec) => {
      const d = h.sections?.[sec];
      if (d) {
        raw[sec].c += d.c;
        raw[sec].t += d.t;
      }
    });
  });

  const sectionStats = SECTION_ORDER.reduce((acc, sec) => {
    const { c, t } = raw[sec];
    acc[sec] = { c, t, pct: t > 0 ? Math.round((c / t) * 100) : 0 };
    return acc;
  }, {} as Record<SectionKey, { c: number; t: number; pct: number }>);

  const weakestSections = SECTION_ORDER.map((sec) => ({
    section: sec,
    label: SECTIONS[sec].label,
    pct: sectionStats[sec].pct,
  }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  const chronological = [...history].reverse().slice(-12);
  const trendData = chronological.map((h, i) => ({
    name: h.date.slice(5) || `#${i + 1}`,
    pct: h.pct,
    score: `${h.score}/${h.total}`,
  }));

  const barData = SECTION_ORDER.map((sec) => ({
    section: sec,
    name: SECTIONS[sec].label,
    pct: sectionStats[sec].pct,
    color: SECTIONS[sec].color,
  }));

  return { avgPct, sectionStats, weakestSections, trendData, barData };
}

export function getRankFromXp(xp: number): { level: number; rank: string; progressPct: number } {
  const level = Math.floor(Math.max(0, xp) / 200) + 1;
  const rank = RANKS[Math.min(RANKS.length - 1, level - 1)];
  const progressPct = (Math.max(0, xp) % 200) / 2;
  return { level, rank, progressPct };
}

export function canAddAdmin(admins: AdminMember[]): boolean {
  // Owner can freely manage admins (capped at generous safety limit of 25)
  return admins.length < 25;
}

export function generateReconciliationCsv(rows: ReconciliationRow[] = RECONCILIATION_REPORT): string {
  const header = 'Klaster,Variantlar,Kanonik Javob,Daraja,Sabab';
  const body = rows.map((r) =>
    [r.cluster, r.variants, r.chosen, r.tier, r.reason]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  return [header, ...body].join('\n');
}

export function loadPersistedState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const fallback = createInitialState();
      return {
        ...fallback,
        ...parsed,
        customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
        moderatedOverrides:
          parsed.moderatedOverrides && typeof parsed.moderatedOverrides === 'object'
            ? parsed.moderatedOverrides
            : {},
        admins: Array.isArray(parsed.admins) ? parsed.admins : [],
        history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
        audit: Array.isArray(parsed.audit) ? parsed.audit : fallback.audit,
        reports: Array.isArray(parsed.reports) ? parsed.reports : fallback.reports,
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : fallback.bookmarks,
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : fallback.mistakes,
        notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : fallback.notes,
        srs: parsed.srs && typeof parsed.srs === 'object' ? parsed.srs : fallback.srs,
      };
    }
  } catch {
    // Fallback cleanly
  }
  return createInitialState();
}

export function persistState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function formatAuditTimestamp(date: Date = new Date()): string {
  return date.toISOString().replace('T', ' ').slice(0, 16);
}

/**
 * Matches spoken voice transcript against options (A/B/C/D, Uzbek/Russian/English numbers, or option text).
 */
export function matchVoiceAnswer(transcript: string, options: string[]): string | null {
  const clean = transcript.trim().toLowerCase();
  if (!clean || options.length === 0) return null;

  const letterMap: [RegExp, number][] = [
    [/^(a|а|bir|birinçi|birinchi|1|one|один|первый)\b/, 0],
    [/^(b|б|ikki|ikkinçi|ikkinchi|2|two|два|второй)\b/, 1],
    [/^(c|с|s|uç|uch|uçinçi|uchinchi|3|three|три|третий)\b/, 2],
    [/^(d|д|tört|to'rt|tort|törtinçi|4|four|четыре|четвертый)\b/, 3],
  ];

  for (const [re, idx] of letterMap) {
    if (re.test(clean) && options[idx]) {
      return options[idx];
    }
  }

  for (const opt of options) {
    const o = opt.toLowerCase();
    if (o.includes(clean) || clean.includes(o)) {
      return opt;
    }
  }

  // Match numeric value spoken
  const nums = clean.match(/\d+(?:[.,]\d+)?/g);
  if (nums) {
    for (const n of nums) {
      const alt = n.replace('.', ',');
      const found = options.find((o) => o.toLowerCase().includes(n) || o.toLowerCase().includes(alt));
      if (found) return found;
    }
  }

  return null;
}
