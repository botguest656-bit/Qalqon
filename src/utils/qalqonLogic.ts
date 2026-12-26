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
  const h = Math.floor(safe / 3600);
  const m = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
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
export function getAvailableTicketCount(approvedQuestions: Question[]): number {
  if (approvedQuestions.length === 0) return 0;
  const blueprint = BLUEPRINTS.Q50;
  const bySec: Record<SectionKey, number> = {
    COMBAT: 0,
    SPIRITUAL: 0,
    LOGIC: 0,
    MATH: 0,
    PHYSICS: 0,
  };
  for (const q of approvedQuestions) {
    if (q.section in bySec) bySec[q.section] += 1;
  }
  return Math.min(...SECTION_ORDER.map((sec) => Math.floor(bySec[sec] / blueprint[sec])));
}

/**
 * Deterministic sequential 50-question tickets without modulo wrapping.
 * Returns [] if ticketNumber is invalid or the bank lacks enough questions for that ticket.
 * Can be studied as a full 50-question ticket (`full50`) or split into 2 halves (`split25`, part 1 or 2).
 */
export function buildNumberedTicket50(
  approvedQuestions: Question[],
  ticketNumber: number,
  splitMode: TicketSplitMode = 'full50',
  part = 1,
): Question[] {
  if (!Number.isInteger(ticketNumber) || ticketNumber < 1) return [];
  const blueprint = BLUEPRINTS.Q50;
  const idx0 = ticketNumber - 1;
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
    const start = idx0 * count;
    if (pool.length < start + count) return [];
    full50.push(...pool.slice(start, start + count));
  }

  if (splitMode === 'full50') return full50;

  const p = Math.max(0, Math.min(1, part - 1));
  return full50.slice(p * 25, (p + 1) * 25);
}

/**
 * Official 100-question simulation assembler (Prompt 4 & 12):
 * STRICTLY enforces 40 COMBAT / 20 SPIRITUAL / 10 MATH / 10 PHYSICS / 20 LOGIC.
 * Shuffles question order AND shuffles each question's 4 options while preserving `q.answer`.
 */
export function buildShuffledExam100(approvedQuestions: Question[]): Question[] {
  const quota: Record<SectionKey, number> = {
    COMBAT: 40,
    SPIRITUAL: 20,
    MATH: 10,
    PHYSICS: 10,
    LOGIC: 20,
  };
  const bySec: Record<SectionKey, Question[]> = {
    COMBAT: [],
    SPIRITUAL: [],
    MATH: [],
    PHYSICS: [],
    LOGIC: [],
  };
  for (const q of approvedQuestions) {
    if (bySec[q.section]) bySec[q.section].push(q);
  }
  const picked: Question[] = [];
  for (const sec of ['COMBAT', 'SPIRITUAL', 'MATH', 'PHYSICS', 'LOGIC'] as SectionKey[]) {
    const pool = shuffleArray(bySec[sec]);
    picked.push(...pool.slice(0, quota[sec]));
  }
  return shuffleArray(picked).map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

/**
 * Free 20-question diagnostic (15 min) proportional to official distribution:
 * 8 COMBAT / 4 SPIRITUAL / 2 MATH / 2 PHYSICS / 4 LOGIC.
 */
export function buildDiagnostic20(approvedQuestions: Question[]): Question[] {
  const quota: Record<SectionKey, number> = {
    COMBAT: 8,
    SPIRITUAL: 4,
    MATH: 2,
    PHYSICS: 2,
    LOGIC: 4,
  };
  const bySec: Record<SectionKey, Question[]> = {
    COMBAT: [],
    SPIRITUAL: [],
    MATH: [],
    PHYSICS: [],
    LOGIC: [],
  };
  for (const q of approvedQuestions) {
    if (bySec[q.section]) bySec[q.section].push(q);
  }
  const picked: Question[] = [];
  for (const sec of ['COMBAT', 'SPIRITUAL', 'MATH', 'PHYSICS', 'LOGIC'] as SectionKey[]) {
    picked.push(...shuffleArray(bySec[sec]).slice(0, quota[sec]));
  }
  return picked.map((q) => ({ ...q, options: shuffleArray(q.options) }));
}

/**
 * Deterministic Daily Challenge (10 questions/day, identical for all users on the same UTC date).
 */
export function buildDailyChallenge10(
  approvedQuestions: Question[],
  dateKey = new Date().toISOString().slice(0, 10),
): Question[] {
  if (approvedQuestions.length === 0) return [];
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const pool = [...approvedQuestions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 10).map((q) => ({ ...q, options: shuffleArray(q.options) }));
}

export const OFFICIAL_SCORE_WEIGHTS: Record<SectionKey, number> = {
  COMBAT: 1.2,
  SPIRITUAL: 1.1,
  MATH: 1.0,
  PHYSICS: 1.0,
  LOGIC: 1.0,
};

/**
 * PQ-3215 (31.01.2020): Recommendation holders applying to Military HEIs receive
 * an additional +50% of their collected test score (max +55 on 110 points).
 */
export function calculateMilitaryBonus50(rawBall: number): number {
  const safe = Math.max(0, Math.min(110, Number(rawBall) || 0));
  return Math.round(safe * 0.5 * 10) / 10;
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
  rawBall: number;
  ballBySection: Record<SectionKey, number>;
  weightedScore: number;
  maxWeightedScore: number;
  sections: Partial<Record<SectionKey, { c: number; t: number; pts: number; maxPts: number }>>;
  topics: Record<string, { c: number; t: number }>;
  wrongIds: string[];
  correctIds: string[];
} {
  let correct = 0;
  let weightedScore = 0;
  let maxWeightedScore = 0;
  const ballBySection: Record<SectionKey, number> = {
    COMBAT: 0,
    SPIRITUAL: 0,
    LOGIC: 0,
    MATH: 0,
    PHYSICS: 0,
  };
  const sections: Partial<Record<SectionKey, { c: number; t: number; pts: number; maxPts: number }>> = {};
  const topics: Record<string, { c: number; t: number }> = {};
  const wrongIds: string[] = [];
  const correctIds: string[] = [];

  items.forEach((q, idx) => {
    const w = OFFICIAL_SCORE_WEIGHTS[q.section] ?? 1.0;
    if (!sections[q.section]) sections[q.section] = { c: 0, t: 0, pts: 0, maxPts: 0 };
    sections[q.section]!.t += 1;
    sections[q.section]!.maxPts = Math.round((sections[q.section]!.maxPts + w) * 10) / 10;
    maxWeightedScore += w;

    if (!topics[q.topic]) topics[q.topic] = { c: 0, t: 0 };
    topics[q.topic].t += 1;

    if (answers[idx] === q.answer) {
      correct += 1;
      weightedScore += w;
      ballBySection[q.section] = Math.round((ballBySection[q.section] + w) * 10) / 10;
      sections[q.section]!.c += 1;
      sections[q.section]!.pts = Math.round((sections[q.section]!.pts + w) * 10) / 10;
      topics[q.topic].c += 1;
      correctIds.push(q.id);
    } else {
      wrongIds.push(q.id);
    }
  });

  const roundedWeighted = Math.min(110, Math.round(weightedScore * 10) / 10);
  const roundedMax = Math.min(110, Math.round(maxWeightedScore * 10) / 10);
  const total = items.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return {
    correct,
    total,
    pct,
    rawBall: roundedWeighted,
    ballBySection,
    weightedScore: roundedWeighted,
    maxWeightedScore: roundedMax,
    sections,
    topics,
    wrongIds,
    correctIds,
  };
}

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const;

export function getNextSrsInterval(currentDays: number, wasCorrect: boolean): number {
  if (!wasCorrect) return 1;
  const idx = SRS_INTERVALS.findIndex((d) => d > currentDays);
  return idx === -1 ? 30 : SRS_INTERVALS[idx];
}

export function validateQuestionForPublish(q: Question): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!q.text || q.text.trim().length < 5) errors.push("Savol matni juda qisqa.");
  if (!Array.isArray(q.options) || q.options.length !== 4) errors.push("Savolda aynan 4 ta variant boʻlishi shart.");
  const matches = q.options.filter((opt) => opt.trim() === q.answer.trim());
  if (matches.length !== 1) errors.push("Savolda aynan 1 ta toʻgʻri javob boʻlishi shart.");
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== q.options.length) {
    errors.push("Bir xil takrorlangan variant mavjud.");
  }
  if (!q.source || q.source.trim().length < 3) errors.push("Manba koʻrsatilmagan savol nashr etilmaydi.");
  if (!q.explanation || q.explanation.trim().length < 5) errors.push("Izohsiz savol nashr etilmaydi.");
  return { ok: errors.length === 0, errors };
}

export function build7DayStudyPlan(
  weakTopics: { topic: string; pct: number }[],
): { day: number; focus: string; task: string }[] {
  const sorted = [...weakTopics].sort((a, b) => a.pct - b.pct);
  const pick = (i: number) => sorted[i]?.topic ?? 'Umumharbiy nizomlar';
  return [
    { day: 1, focus: pick(0), task: '25 ta mavzuviy savol + xatolar tahlili' },
    { day: 2, focus: pick(1), task: 'Ensiklopediya maqolasi + 20 ta mashq' },
    { day: 3, focus: pick(2), task: 'Xatolar daftaridan takrorlash (1/3/7 kun)' },
    { day: 4, focus: pick(0), task: '50 savollik bilet (vaqt bilan)' },
    { day: 5, focus: pick(3), task: 'Matematika va fizika formula takrori (20 savol)' },
    { day: 6, focus: 'Mantiqiy savollar', task: 'Kunlik 10 savol + 25 talik tezkor mashq' },
    { day: 7, focus: 'Umumiy nazorat', task: '100 savollik rasmiy simulyatsiya (3 soat / 180 daq.)' },
  ];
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
      .replace(' va ichki xizmat', '')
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
