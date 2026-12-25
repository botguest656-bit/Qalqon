import {
  ALL_TOPICS,
  BLUEPRINTS,
  MAX_ADMINS,
  OFFICER_RANKS,
  OWNER_EMAIL,
  SECTIONS,
  SECTION_ORDER,
} from '../data/seed';
import type {
  AdminMember,
  ExamHistoryEntry,
  Question,
  SectionKey,
  TicketFormat,
  TicketSplitMode,
  UserRole,
} from '../types/qalqon';

export function isOwnerEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === OWNER_EMAIL.toLowerCase());
}

export function isAdminEmail(email: string | null | undefined, admins: AdminMember[]): boolean {
  if (!email) return false;
  const norm = email.trim().toLowerCase();
  return admins.some((a) => a.email.trim().toLowerCase() === norm);
}

/**
 * Only junior officers (Leytenant) and above are eligible for Admin access.
 */
export function isOfficerRank(rank?: string | null): boolean {
  if (!rank) return false;
  const norm = rank.trim().toLowerCase();
  return OFFICER_RANKS.some((r) => r.toLowerCase() === norm);
}

export function resolveActualRole(
  email: string | null | undefined,
  admins: AdminMember[],
  isApprovedRegularUser = false,
): UserRole {
  if (isOwnerEmail(email)) return 'OWNER';
  if (isAdminEmail(email, admins)) return 'ADMIN';
  if (email && isApprovedRegularUser) return 'USER';
  return 'GUEST';
}

export function resolveEffectiveRole(actualRole: UserRole, previewRole: UserRole | null): UserRole {
  if (actualRole === 'OWNER' && previewRole) {
    return previewRole;
  }
  return actualRole;
}

export function canAddAdmin(admins: AdminMember[]): boolean {
  return admins.length < MAX_ADMINS;
}

export function canAccessAdmin(role: UserRole): boolean {
  return role === 'OWNER' || role === 'ADMIN';
}

export function canManageAdmins(actualRole: UserRole): boolean {
  return actualRole === 'OWNER';
}

export function emailToDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[@.]/g, '_');
}

export function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function formatNumberSpaced(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function buildBalancedTicket(
  approvedQuestions: Question[],
  format: TicketFormat,
  shuffle = true,
): Question[] {
  const blueprint = BLUEPRINTS[format];
  const bySec: Record<SectionKey, Question[]> = {
    COMBAT: [],
    SPIRITUAL: [],
    LOGIC: [],
    MATH: [],
    PHYSICS: [],
  };
  for (const q of approvedQuestions) {
    if (bySec[q.section]) bySec[q.section].push(q);
  }
  const result: Question[] = [];
  for (const sec of SECTION_ORDER) {
    const pool = shuffle ? shuffleArray(bySec[sec]) : bySec[sec];
    result.push(...pool.slice(0, blueprint[sec]));
  }
  return result;
}

/**
 * Deterministic 100 tickets × 50 questions across the 5,000-question bank.
 * Strictly sequential by section order: COMBAT (20) -> SPIRITUAL (10) -> LOGIC (10) -> MATH (5) -> PHYSICS (5).
 * Can be studied as a full 50-question ticket (`full50`) or split into 2 halves (`split25`, part 1 or 2).
 */
export function buildNumberedTicket50(
  approvedQuestions: Question[],
  ticketNumber: number,
  splitMode: TicketSplitMode = 'full50',
  part = 1,
): Question[] {
  const blueprint = BLUEPRINTS.Q50;
  const idx0 = Math.max(0, Math.min(99, ticketNumber - 1));
  const bySec: Record<SectionKey, Question[]> = {
    COMBAT: [],
    SPIRITUAL: [],
    LOGIC: [],
    MATH: [],
    PHYSICS: [],
  };
  for (const q of approvedQuestions) {
    if (bySec[q.section]) bySec[q.section].push(q);
  }

  const full50: Question[] = [];
  for (const sec of SECTION_ORDER) {
    const count = blueprint[sec];
    const pool = bySec[sec];
    if (pool.length === 0) continue;
    const start = (idx0 * count) % Math.max(1, pool.length);
    for (let i = 0; i < count; i++) {
      full50.push(pool[(start + i) % pool.length]);
    }
  }

  if (splitMode === 'full50') return full50;

  const p = Math.max(0, Math.min(1, part - 1));
  return full50.slice(p * 25, (p + 1) * 25);
}

/**
 * Official 100-question randomized exam simulator:
 * pulls 100 unique questions randomly across the entire bank (weighted cleanly across sections)
 * AND shuffles each question's A/B/C/D options randomly.
 */
export function buildShuffledExam100(approvedQuestions: Question[]): Question[] {
  const target = Math.min(100, approvedQuestions.length);
  const picked = shuffleArray(approvedQuestions).slice(0, target);
  return picked.map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

export function buildWeakAreaQuiz(
  approvedQuestions: Question[],
  mistakeIds: string[],
  maxCount = 20,
): Question[] {
  const set = new Set(mistakeIds);
  const weak = approvedQuestions.filter((q) => set.has(q.id));
  if (weak.length >= 6) return shuffleArray(weak).slice(0, maxCount);
  const fallback = approvedQuestions.filter((q) => !set.has(q.id));
  return shuffleArray([...weak, ...shuffleArray(fallback).slice(0, Math.max(0, 12 - weak.length))]);
}

export function calculateExamScore(
  items: Question[],
  answers: Record<number, string>,
): {
  correct: number;
  total: number;
  pct: number;
  sections: Partial<Record<SectionKey, { c: number; t: number }>>;
  topics: Record<string, { c: number; t: number }>;
  wrongIds: string[];
  correctIds: string[];
} {
  let correct = 0;
  const sections: Partial<Record<SectionKey, { c: number; t: number }>> = {};
  const topics: Record<string, { c: number; t: number }> = {};
  const wrongIds: string[] = [];
  const correctIds: string[] = [];

  items.forEach((q, idx) => {
    if (!sections[q.section]) sections[q.section] = { c: 0, t: 0 };
    sections[q.section]!.t += 1;

    if (!topics[q.topic]) topics[q.topic] = { c: 0, t: 0 };
    topics[q.topic].t += 1;

    if (answers[idx] === q.answer) {
      correct += 1;
      sections[q.section]!.c += 1;
      topics[q.topic].c += 1;
      correctIds.push(q.id);
    } else {
      wrongIds.push(q.id);
    }
  });

  const total = items.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, pct, sections, topics, wrongIds, correctIds };
}

export function computeDashboardStats(history: ExamHistoryEntry[]) {
  const secTotals: Record<SectionKey, { c: number; t: number }> = {
    COMBAT: { c: 0, t: 0 },
    SPIRITUAL: { c: 0, t: 0 },
    LOGIC: { c: 0, t: 0 },
    MATH: { c: 0, t: 0 },
    PHYSICS: { c: 0, t: 0 },
  };
  const topicTotals: Record<string, { c: number; t: number }> = {};
  for (const t of ALL_TOPICS) {
    topicTotals[t.id] = { c: 0, t: 0 };
  }

  for (const h of history) {
    for (const sec of SECTION_ORDER) {
      const entry = h.sections?.[sec];
      if (entry) {
        secTotals[sec].c += entry.c;
        secTotals[sec].t += entry.t;
      }
    }
    if (h.topics) {
      for (const [tKey, val] of Object.entries(h.topics)) {
        if (!topicTotals[tKey]) topicTotals[tKey] = { c: 0, t: 0 };
        topicTotals[tKey].c += val.c;
        topicTotals[tKey].t += val.t;
      }
    }
  }

  const sectionData = SECTION_ORDER.map((sec) => {
    const { c, t } = secTotals[sec];
    const pct = t > 0 ? Math.round((c / t) * 100) : 0;
    return {
      key: sec,
      label: SECTIONS[sec].label,
      shortLabel: SECTIONS[sec].label.split(' ')[0],
      correct: c,
      total: t,
      pct,
      color: SECTIONS[sec].color,
    };
  });

  // Radar chart across ALL 24 subjects (uses actual topic results, falls back to section accuracy or 0 when unattempted)
  const shortName = (id: string) => {
    const clean = id
      .replace(' tayyorgarligi', '')
      .replace(' va huquq', '')
      .replace(' va transport', '')
      .replace(' va taʼminot', '')
      .replace(' va intizom', '')
      .replace(' va içki xizmat', '')
      .replace(' tayyorgarlik', '')
      .replace(' savollar', '')
      .replace(' asoslari', '')
      .replace(' qoidalari', '')
      .replace('Maʼnaviy-maʼrifiy', 'Maʼnaviyat')
      .replace('Havo hujumidan mudofaa', 'HHM');
    return clean.length > 13 ? `${clean.slice(0, 12)}…` : clean;
  };

  const radarData = ALL_TOPICS.map((topic) => {
    const stat = topicTotals[topic.id];
    const secStat = secTotals[topic.section];
    const pct =
      stat && stat.t > 0
        ? Math.round((stat.c / stat.t) * 100)
        : secStat.t > 0
          ? Math.round((secStat.c / secStat.t) * 100)
          : 0;
    return {
      subject: shortName(topic.id),
      fullName: topic.id,
      section: topic.section,
      score: pct,
      attempted: stat?.t ?? 0,
      fullMark: 100,
    };
  });

  const timelineData = history.map((h, i) => ({
    index: i + 1,
    attempt: `#${i + 1}`,
    date: h.date.slice(5, 16).replace('T', ' '),
    mode: h.mode,
    pct: h.pct,
    score: h.score,
    total: h.total,
  }));

  const avgPct =
    history.length > 0
      ? Math.round(history.reduce((acc, h) => acc + h.pct, 0) / history.length)
      : 0;
  const bestPct = history.length > 0 ? Math.max(...history.map((h) => h.pct)) : 0;

  const latestExam = history.length > 0 ? history[0] : null;
  const totalExams = history.length;
  const totalQuestionsAnswered = history.reduce((acc, h) => acc + (h.total || 0), 0);
  const passedCount = history.filter((h) => h.pct >= 70).length;
  const deltaVsAvg = latestExam ? latestExam.pct - avgPct : 0;

  // Time distribution across history (using actual recorded durationSec / sectionTime when available)
  const secTimeAccum: Record<SectionKey, { sec: number; q: number }> = {
    COMBAT: { sec: 0, q: 0 },
    SPIRITUAL: { sec: 0, q: 0 },
    LOGIC: { sec: 0, q: 0 },
    MATH: { sec: 0, q: 0 },
    PHYSICS: { sec: 0, q: 0 },
  };
  let totalDurationSec = 0;
  let timedQuestions = 0;

  for (const h of history) {
    if (typeof h.durationSec === 'number' && h.durationSec > 0) {
      totalDurationSec += h.durationSec;
      timedQuestions += h.total || 0;
    }
    for (const sec of SECTION_ORDER) {
      const qCount = h.sections?.[sec]?.t ?? 0;
      const tVal = h.sectionTime?.[sec];
      if (typeof tVal === 'number' && tVal > 0 && qCount > 0) {
        secTimeAccum[sec].sec += tVal;
        secTimeAccum[sec].q += qCount;
      }
    }
  }

  const avgSecPerQ =
    timedQuestions > 0 ? Math.round(totalDurationSec / timedQuestions) : 0;

  const sectionTimeData = SECTION_ORDER.map((sec) => {
    const acc = secTimeAccum[sec];
    const avgSec = acc.q > 0 ? Math.round(acc.sec / acc.q) : 0;
    return {
      key: sec,
      label: SECTIONS[sec].label,
      totalSec: Math.round(acc.sec),
      avgSec,
      questions: acc.q,
      color: SECTIONS[sec].color,
    };
  });

  const timedSections = sectionTimeData.filter((d) => d.avgSec > 0);
  const fastestSection =
    timedSections.length > 0
      ? [...timedSections].sort((a, b) => a.avgSec - b.avgSec)[0]
      : null;
  const slowestSection =
    timedSections.length > 0
      ? [...timedSections].sort((a, b) => b.avgSec - a.avgSec)[0]
      : null;

  return {
    sectionData,
    radarData,
    timelineData,
    avgPct,
    bestPct,
    latestExam,
    totalExams,
    totalQuestionsAnswered,
    passedCount,
    deltaVsAvg,
    totalDurationSec,
    avgSecPerQ,
    sectionTimeData,
    fastestSection,
    slowestSection,
  };
}

/**
 * Play crisp Web Audio API warning tones for the exam per-question countdown timer.
 * Safe no-op in browsers/environments without AudioContext.
 */
let sharedAudioCtx: AudioContext | null = null;
export function playTimerBeep(type: 'warn' | 'urgent' | 'timeout'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    if (type === 'warn') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'urgent') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch {
    // Audio silently skipped if blocked
  }
}

export function buildCsvExport(rows: Question[]): string {
  const header = ['id', 'section', 'topic', 'status', 'difficulty', 'text', 'answer', 'source'];
  const esc = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [header.join(',')];
  for (const q of rows) {
    lines.push(
      [q.id, q.section, q.topic, q.status, q.difficulty, q.text, q.answer, q.source].map(esc).join(','),
    );
  }
  return lines.join('\n');
}

export function computeNextSrsDays(currentDue: number, quality: 0 | 1 | 2): number {
  if (quality === 0) return 0;
  if (quality === 1) return Math.max(1, (currentDue || 0) + 1);
  return Math.max(3, (currentDue || 1) * 2);
}
