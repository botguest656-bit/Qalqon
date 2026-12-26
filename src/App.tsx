/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DashboardView } from './components/DashboardView';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ExamView } from './components/ExamView';
import { HomeView } from './components/HomeView';
import { LegalView } from './components/LegalView';
import { LoginGate } from './components/LoginGate';
import { Navbar } from './components/Navbar';
import { StudyView } from './components/StudyView';
import { TicketsView } from './components/TicketsView';
import { Toast } from './components/Toast';
import { TopicsView } from './components/TopicsView';
import { TsLogo } from './components/TsLogo';
import { localizeText, TRANSLATIONS } from './data/i18n';
import { QUESTION_BANK } from './data/questionBank';
import {
  DIAGNOSTIC_DURATION_SEC,
  LEGAL_META,
  MAX_ADMINS,
  OFFICIAL_SIM_DURATION_SEC,
  OWNER_EMAIL,
  PENDING_REVIEW_QUESTIONS,
  SECTION_ORDER,
  STORAGE_KEY,
  TICKET_FULL_DURATION_MIN,
  TICKET_SPLIT_DURATION_MIN,
  createInitialState,
} from './data/seed';
import type {
  AccessRequestRecord,
  AdminMember,
  AppState,
  ApprovedUserRecord,
  AuditEntry,
  ExamSession,
  LangCode,
  PageId,
  Question,
  QuestionStatus,
  ReportEntry,
  SectionKey,
  TicketSplitMode,
  UserRole,
} from './types/qalqon';
import {
  buildCsvExport,
  buildDailyChallenge10,
  buildDiagnostic20,
  buildNumberedTicket50,
  buildShuffledExam100,
  buildWeakAreaQuiz,
  calculateExamScore,
  canAddAdmin,
  isOfficerRank,
  playTimerBeep,
  shuffleArray,
} from './utils/qalqonLogic';

const ACTIVE_SESSION_KEY = 'qalqon_active_session_v1';

const PER_QUESTION_LIMIT_SEC = 45;

interface AuthAccount {
  login: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'USER';
  fullName: string;
  rank: string;
  unit: string;
  position: string;
  addedBy?: string;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatAuditTimestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function loadPersistedState(): AppState {
  const base = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...base,
      ...parsed,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : base.bookmarks,
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : base.mistakes,
      history: Array.isArray(parsed.history) ? parsed.history : base.history,
      customQuestions: Array.isArray(parsed.customQuestions)
        ? parsed.customQuestions
        : base.customQuestions,
      moderatedOverrides:
        parsed.moderatedOverrides && typeof parsed.moderatedOverrides === 'object'
          ? parsed.moderatedOverrides
          : base.moderatedOverrides,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : base.notes,
      srs: parsed.srs && typeof parsed.srs === 'object' ? parsed.srs : base.srs,
      audit: Array.isArray(parsed.audit) ? parsed.audit : base.audit,
      reports: Array.isArray(parsed.reports) ? parsed.reports : base.reports,
    };
  } catch {
    return base;
  }
}

function persistState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

const EMPTY_SESSION: ExamSession = {
  active: false,
  items: [],
  title: 'Rasmiy imtihon (100 savol)',
  instant: true,
  idx: 0,
  answers: {},
  flagged: {},
  remaining: OFFICIAL_SIM_DURATION_SEC,
  totalDurationSec: OFFICIAL_SIM_DURATION_SEC,
  usePerQuestionTimer: false,
  perQuestionRemaining: PER_QUESTION_LIMIT_SEC,
  perQuestionLimit: PER_QUESTION_LIMIT_SEC,
  finished: false,
  timeSpent: {},
};

function loadActiveSession(): ExamSession {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return EMPTY_SESSION;
    const parsed = JSON.parse(raw) as Partial<ExamSession>;
    if (parsed && parsed.active && Array.isArray(parsed.items) && parsed.items.length > 0 && !parsed.finished) {
      return {
        ...EMPTY_SESSION,
        ...parsed,
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        flagged: parsed.flagged && typeof parsed.flagged === 'object' ? parsed.flagged : {},
        timeSpent: parsed.timeSpent && typeof parsed.timeSpent === 'object' ? parsed.timeSpent : {},
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return EMPTY_SESSION;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [page, setPage] = useState<PageId>('home');
  const [showLogin, setShowLogin] = useState(false);
  const [session, setSession] = useState<ExamSession>(() => loadActiveSession());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Server-side scrypt Login/Password auth state (Bearer token strictly in React memory!)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [ownerLoginHint, setOwnerLoginHint] = useState('nullname385');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Roster & request state synced from server API
  const [remoteAdmins, setRemoteAdmins] = useState<AdminMember[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUserRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);

  const toastTimerRef = useRef<number | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const soundEnabledRef = useRef<boolean>(state.soundEnabled ?? true);
  soundEnabledRef.current = state.soundEnabled ?? true;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3200);
  }, []);

  // Combined question pool merging 5,000 unique bank + pending review (with overrides) + custom questions
  const allQuestions = useMemo<Question[]>(() => {
    const pendingWithOverrides = PENDING_REVIEW_QUESTIONS.map((q) => ({
      ...q,
      status: state.moderatedOverrides[q.id] ?? q.status,
    }));
    const customWithOverrides = state.customQuestions.map((q) => ({
      ...q,
      status: state.moderatedOverrides[q.id] ?? q.status,
    }));
    return [...customWithOverrides, ...pendingWithOverrides, ...QUESTION_BANK];
  }, [state.customQuestions, state.moderatedOverrides]);

  const approved = useMemo(
    () => allQuestions.filter((q) => q.status === 'approved'),
    [allQuestions]
  );
  const pending = useMemo(
    () => allQuestions.filter((q) => q.status === 'pending'),
    [allQuestions]
  );
  const t = TRANSLATIONS[state.lang] ?? TRANSLATIONS['uz-latn'];

  // Persist study progress & preferences to localStorage (NEVER auth tokens!)
  useEffect(() => {
    persistState(state);
  }, [state]);

  // Persist active exam session locally so offline/disconnect never loses answers
  useEffect(() => {
    try {
      if (session.active && !session.finished && session.items.length > 0) {
        window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  // Initial server auth status check (no Firebase Console Email/Password dependency)
  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const res = await fetch('/api/auth/status');
        if (res.ok) {
          const data = (await res.json()) as {
            needsSetup?: boolean;
            ownerLoginHint?: string;
            adminLoginHint?: string;
          };
          if (active) {
            setNeedsSetup(Boolean(data.needsSetup));
            if (data.ownerLoginHint) setOwnerLoginHint(data.ownerLoginHint);
          }
        }
      } catch {
        if (active) {
          setAuthError('Server autentifikatsiya xizmati bilan aloqa o‘rnatilmadi.');
        }
      } finally {
        if (active) setAuthReady(true);
      }
    };
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  const isRealOwner = authUser?.role === 'OWNER';
  const isRemoteAdmin = authUser?.role === 'ADMIN';
  const isAuthorized = Boolean(authUser);

  // Resolve effective role: only real Owner can preview ADMIN/USER roles
  const effectiveRole: UserRole = useMemo(() => {
    if (!authUser) return 'GUEST';
    if (isRealOwner) {
      if (state.previewRole === 'ADMIN' || state.previewRole === 'USER') {
        return state.previewRole;
      }
      return 'OWNER';
    }
    return authUser.role;
  }, [authUser, isRealOwner, state.previewRole]);

  const refreshRoster = useCallback(async (token: string | null) => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/roster', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        admins?: AuthAccount[];
        users?: AuthAccount[];
        requests?: AccessRequestRecord[];
      };
      setRemoteAdmins(
        (data.admins ?? []).map((a) => ({
          login: a.login,
          email: a.email,
          name: a.fullName || a.login,
          role: 'ADMIN',
          rank: a.rank,
          unit: a.unit,
          position: a.position,
          addedBy: a.addedBy ?? OWNER_EMAIL,
        }))
      );
      setApprovedUsers(
        (data.users ?? []).map((u) => ({
          login: u.login,
          email: u.email,
          name: u.fullName || u.login,
          rank: u.rank,
          unit: u.unit,
          position: u.position,
          addedBy: u.addedBy ?? OWNER_EMAIL,
        }))
      );
      setAccessRequests(data.requests ?? []);
    } catch {
      // Ignore transient roster errors
    }
  }, []);

  useEffect(() => {
    if (authToken && (isRealOwner || isRemoteAdmin)) {
      void refreshRoster(authToken);
    }
  }, [authToken, isRealOwner, isRemoteAdmin, refreshRoster]);

  const finishExamSession = useCallback((targetSession: ExamSession) => {
    const finalElapsed = Math.max(0, Date.now() - questionStartRef.current);
    const mergedTimeSpent: Record<number, number> = {
      ...targetSession.timeSpent,
      [targetSession.idx]: (targetSession.timeSpent[targetSession.idx] ?? 0) + finalElapsed,
    };

    const res = calculateExamScore(targetSession.items, targetSession.answers);
    const xpEarned = res.correct * 10;

    // Aggregate exact seconds spent per section and overall
    const sectionTimeMs: Partial<Record<SectionKey, number>> = {};
    let totalMs = 0;
    targetSession.items.forEach((q, idx) => {
      const ms = mergedTimeSpent[idx] ?? 0;
      totalMs += ms;
      sectionTimeMs[q.section] = (sectionTimeMs[q.section] ?? 0) + ms;
    });

    const elapsedByClockSec = Math.max(
      1,
      Math.round((targetSession.totalDurationSec ?? OFFICIAL_SIM_DURATION_SEC) - targetSession.remaining)
    );
    const durationSec = Math.max(1, Math.round(totalMs / 1000) || elapsedByClockSec);
    const avgSecPerQ = res.total > 0 ? Math.max(1, Math.round(durationSec / res.total)) : 0;

    const sectionTime: Partial<Record<SectionKey, number>> = {};
    for (const sec of SECTION_ORDER) {
      const ms = sectionTimeMs[sec] ?? 0;
      if (ms > 0) sectionTime[sec] = Math.max(1, Math.round(ms / 1000));
    }

    setSession({ ...targetSession, timeSpent: mergedTimeSpent, finished: true });

    setState((prev) => {
      const nextMistakes = new Set(prev.mistakes);
      res.wrongIds.forEach((id) => nextMistakes.add(id));
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        mistakes: Array.from(nextMistakes).slice(0, 800),
        history: [
          {
            date: new Date().toISOString().slice(0, 16),
            mode: targetSession.title,
            score: res.correct,
            total: res.total,
            pct: res.pct,
            weightedScore: res.weightedScore,
            maxWeightedScore: res.maxWeightedScore,
            durationSec,
            avgSecPerQ,
            sectionTime,
            sections: res.sections,
            topics: res.topics,
          },
          ...prev.history,
        ].slice(0, 60),
      };
    });

    if (res.pct === 100) {
      setConfettiTrigger((c) => c + 1);
    }
  }, []);

  // Exam global countdown timer; per-question timer & auto-advance are strictly opt-in
  useEffect(() => {
    if (!session.active || session.finished || page !== 'exam') return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (!prev.active || prev.finished) return prev;
        const nextTotal = Math.max(0, prev.remaining - 1);

        if (nextTotal <= 0) {
          if (soundEnabledRef.current && prev.usePerQuestionTimer) playTimerBeep('timeout');
          return { ...prev, remaining: 0, perQuestionRemaining: 0 };
        }

        if (!prev.usePerQuestionTimer) {
          return { ...prev, remaining: nextTotal };
        }

        const nextPerQ = prev.perQuestionRemaining - 1;
        if (soundEnabledRef.current) {
          if (nextPerQ === 10) playTimerBeep('warn');
          else if (nextPerQ <= 3 && nextPerQ >= 1) playTimerBeep('urgent');
          else if (nextPerQ <= 0) playTimerBeep('timeout');
        }

        if (nextPerQ <= 0) {
          const isLast = prev.idx >= prev.items.length - 1;
          if (isLast) {
            return { ...prev, remaining: 0, perQuestionRemaining: 0 };
          }
          const elapsed = Date.now() - questionStartRef.current;
          questionStartRef.current = Date.now();
          return {
            ...prev,
            remaining: nextTotal,
            idx: prev.idx + 1,
            perQuestionRemaining: prev.perQuestionLimit,
            timeSpent: {
              ...prev.timeSpent,
              [prev.idx]: (prev.timeSpent[prev.idx] ?? 0) + elapsed,
            },
          };
        }

        return {
          ...prev,
          remaining: nextTotal,
          perQuestionRemaining: nextPerQ,
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.active, session.finished, page]);

  useEffect(() => {
    if (session.active && !session.finished && session.remaining === 0) {
      finishExamSession(session);
    }
  }, [session, finishExamSession]);

  const handleSignIn = async (login: string, password: string): Promise<void> => {
    setAuthError(null);
    setAuthLoading(true);
    const cleanLogin = login.trim();
    try {
      // On first launch (empty store), let the owner initialize with just login + password
      if (needsSetup) {
        if (cleanLogin.toLowerCase() !== ownerLoginHint.toLowerCase()) {
          setAuthError(`Avval platforma egasi (${ownerLoginHint}) birinchi marta kirishi kerak.`);
          return;
        }
        const setupRes = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ownerLogin: cleanLogin,
            ownerPassword: password,
          }),
        });
        const setupData = (await setupRes.json()) as {
          token?: string;
          user?: AuthAccount;
          error?: string;
        };
        if (!setupRes.ok || !setupData.token || !setupData.user) {
          setAuthError(setupData.error || 'Tizimga kirish amalga oshmadi.');
          return;
        }
        setAuthToken(setupData.token);
        setAuthUser(setupData.user);
        setNeedsSetup(false);
        setShowLogin(false);
        showToast(`${setupData.user.login} (${setupData.user.role}) ✓`);
        return;
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: cleanLogin, password }),
      });
      const data = (await res.json()) as { token?: string; user?: AuthAccount; error?: string };
      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Login yoki parol noto‘g‘ri.');
        return;
      }
      setAuthToken(data.token);
      setAuthUser(data.user);
      setNeedsSetup(false);
      setShowLogin(false);
      showToast(`${data.user.login} (${data.user.role}) ✓`);
    } catch {
      setAuthError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    const token = authToken;
    setAuthToken(null);
    setAuthUser(null);
    setRemoteAdmins([]);
    setApprovedUsers([]);
    setAccessRequests([]);
    setPage('home');
    setSession(EMPTY_SESSION);
    if (token) {
      void fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => null);
    }
  };

  const startExam = useCallback(
    (
      items: Question[],
      title: string,
      instant = true,
      durationSec?: number,
      perQuestionLimit = PER_QUESTION_LIMIT_SEC,
      usePerQuestionTimer = false
    ) => {
      questionStartRef.current = Date.now();
      const totalDuration = durationSec ?? Math.max(perQuestionLimit, items.length * perQuestionLimit);
      setSession({
        active: true,
        items,
        title,
        instant,
        idx: 0,
        answers: {},
        flagged: {},
        remaining: totalDuration,
        totalDurationSec: totalDuration,
        usePerQuestionTimer,
        perQuestionRemaining: perQuestionLimit,
        perQuestionLimit,
        finished: false,
        timeSpent: {},
      });
      setPage('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const startExam100 = useCallback(() => {
    const items = buildShuffledExam100(approved);
    startExam(
      items,
      t.fmt100Title,
      false,
      OFFICIAL_SIM_DURATION_SEC,
      PER_QUESTION_LIMIT_SEC,
      false
    );
  }, [approved, startExam, t.fmt100Title]);

  const startDiagnostic20 = useCallback(() => {
    const items = buildDiagnostic20(approved);
    startExam(
      items,
      'Bepul diagnostika (20 savol)',
      false,
      DIAGNOSTIC_DURATION_SEC,
      45
    );
  }, [approved, startExam]);

  const startDaily10 = useCallback(() => {
    const items = buildDailyChallenge10(approved);
    startExam(items, 'Kunlik 10 savol', true, 10 * PER_QUESTION_LIMIT_SEC, PER_QUESTION_LIMIT_SEC);
  }, [approved, startExam]);

  const navigate = useCallback(
    (target: PageId) => {
      if (target === 'admin' && !isRealOwner && effectiveRole !== 'ADMIN') {
        setShowLogin(true);
        return;
      }
      setShowLogin(false);
      setPage(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (target === 'exam' && !session.active) {
        startExam100();
      }
    },
    [session.active, startExam100, isRealOwner, effectiveRole]
  );

  const handleLangChange = (lang: LangCode) => {
    setState((prev) => ({ ...prev, lang }));
  };

  const handleToggleSound = () => {
    setState((prev) => {
      const next = !(prev.soundEnabled ?? true);
      return { ...prev, soundEnabled: next };
    });
  };

  const handlePreviewRoleChange = (nextRole: UserRole) => {
    if (!isRealOwner) return;
    setState((prev) => ({ ...prev, previewRole: nextRole === 'OWNER' ? null : nextRole }));
    const lbl = nextRole === 'OWNER' ? t.roleOwner : nextRole === 'ADMIN' ? t.roleAdmin : t.roleUser;
    showToast(`${t.roleLabel}: ${lbl}`);
  };

  const handlePracticeTopic = (topicId: string, limit = 10) => {
    const pool = shuffleArray(approved.filter((q) => q.topic === topicId));
    if (pool.length === 0) {
      showToast('Bu boʻlimdagi savollar hozircha tekshiruv navbatida.');
      return;
    }
    const batch = pool.slice(0, limit).map((q) => ({
      ...q,
      options: shuffleArray(q.options),
    }));
    startExam(
      batch,
      `${topicId} — Mashq (${batch.length})`,
      true,
      batch.length * PER_QUESTION_LIMIT_SEC,
      PER_QUESTION_LIMIT_SEC
    );
  };

  const handlePracticeSection = (section: SectionKey) => {
    const pool = shuffleArray(approved.filter((q) => q.section === section))
      .slice(0, 25)
      .map((q) => ({ ...q, options: shuffleArray(q.options) }));
    if (pool.length === 0) return;
    startExam(pool, t.sections[section], true, pool.length * PER_QUESTION_LIMIT_SEC, PER_QUESTION_LIMIT_SEC);
  };

  const handleLaunchNumberedTicket = (
    ticketNum: number,
    splitMode: TicketSplitMode,
    part: number
  ) => {
    const items = buildNumberedTicket50(approved, ticketNum, splitMode, part);
    if (items.length === 0) {
      showToast('Bu bilet uchun yetarli savol topilmadi.');
      return;
    }
    const mins = splitMode === 'full50' ? TICKET_FULL_DURATION_MIN : TICKET_SPLIT_DURATION_MIN;
    const partLabel =
      splitMode === 'full50'
        ? `Bilet №${ticketNum} (50)`
        : `Bilet №${ticketNum} — ${part}-qism (25)`;
    startExam(items, partLabel, false, mins * 60, PER_QUESTION_LIMIT_SEC, false);
  };

  const handleGoIndex = (newIdx: number) => {
    const clamped = Math.max(0, Math.min(session.items.length - 1, newIdx));
    const elapsed = Date.now() - questionStartRef.current;
    questionStartRef.current = Date.now();
    setSession((prev) => ({
      ...prev,
      idx: clamped,
      perQuestionRemaining: prev.perQuestionLimit,
      timeSpent: {
        ...prev.timeSpent,
        [prev.idx]: (prev.timeSpent[prev.idx] ?? 0) + elapsed,
      },
    }));
  };

  const handleSelectAnswer = (opt: string) => {
    const q = session.items[session.idx];
    if (!q) return;
    if (session.instant && session.answers[session.idx]) return;

    setSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [prev.idx]: opt },
    }));

    if (opt !== q.answer) {
      setState((prev) =>
        prev.mistakes.includes(q.id)
          ? prev
          : { ...prev, mistakes: [...prev.mistakes, q.id].slice(0, 800) }
      );
    }
  };

  const handleToggleFlag = (idx: number) => {
    setSession((prev) => ({
      ...prev,
      flagged: { ...prev.flagged, [idx]: !prev.flagged[idx] },
    }));
  };

  const handleToggleBookmark = (qId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(qId);
      showToast(exists ? t.studyRemove : t.examBookmarked);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== qId)
          : [...prev.bookmarks, qId].slice(0, 400),
      };
    });
  };

  const handleSaveNote = (qId: string, text: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (text) nextNotes[qId] = text;
      else delete nextNotes[qId];
      return { ...prev, notes: nextNotes };
    });
    showToast(t.studySave);
  };

  const appendAudit = (action: string, detail: string) => {
    const actor = isRealOwner ? 'Owner' : 'Admin';
    const localEntry: AuditEntry = { ts: formatAuditTimestamp(), actor, action, detail };
    setState((prev) => ({ ...prev, audit: [localEntry, ...prev.audit].slice(0, 50) }));
  };

  const handleSubmitReport = (qId: string, reason: string) => {
    const localRep: ReportEntry = { id: `rep_${Date.now()}`, qId, reason, status: 'Yangi' };
    setState((prev) => ({ ...prev, reports: [localRep, ...prev.reports].slice(0, 50) }));
    showToast(t.reqSent);
  };

  const handleRateFlash = (qId: string, days: number) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 5,
      srs: { ...prev.srs, [qId]: { dueDays: days, updated: Date.now() } },
    }));
    showToast(`+5 XP · ${days}`);
  };

  const handleModerateQuestion = (id: string, status: QuestionStatus) => {
    setState((prev) => ({
      ...prev,
      moderatedOverrides: { ...prev.moderatedOverrides, [id]: status },
    }));
    appendAudit(status === 'approved' ? 'SAVOL_TASDIQLANDI' : 'SAVOL_RAD_ETILDI', id);
    showToast(status === 'approved' ? t.adminApprove : t.adminReject);
  };

  const handleAddQuestion = (payload: {
    section: SectionKey;
    topic: string;
    text: string;
    answer: string;
    wrongOptions: string[];
    explanation: string;
  }) => {
    const nextStatus: QuestionStatus = isRealOwner ? 'approved' : 'pending';
    const qId = `cq_${Date.now()}`;
    const options = [payload.answer, ...payload.wrongOptions].slice(0, 4);
    const newQ: Question = {
      id: qId,
      text: payload.text,
      type: 'single',
      options,
      answer: payload.answer,
      aliases: [],
      rejected: [],
      explanation: payload.explanation || 'Admin',
      topic: payload.topic,
      section: payload.section,
      difficulty: 2,
      status: nextStatus,
      confidence: 0.9,
      source: 'Admin CRUD',
    };
    setState((prev) => ({ ...prev, customQuestions: [newQ, ...prev.customQuestions] }));
    appendAudit('SAVOL_QOSHILDI', payload.text.slice(0, 60));
    showToast(t.studySave);
  };

  const handleAddAdmin = async (
    loginOrEmail: string,
    name: string,
    rank: string,
    unit: string,
    position: string,
    password?: string
  ): Promise<boolean> => {
    if (!isRealOwner || !authToken) return false;
    if (!canAddAdmin(remoteAdmins)) {
      showToast(`${t.adminMaxReached} (${MAX_ADMINS}/${MAX_ADMINS})`);
      return false;
    }
    if (!isOfficerRank(rank)) {
      showToast(t.reqOfficerOnlyNote);
      return false;
    }
    try {
      const res = await fetch('/api/auth/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          login: loginOrEmail.trim().toLowerCase(),
          fullName: name.trim() || 'Admin Ofitser',
          rank: rank.trim(),
          unit: unit.trim() || '00000-sonli harbiy qism',
          position: position.trim() || 'Ofitser',
          password: password || '',
        }),
      });
      const data = (await res.json()) as { admin?: AuthAccount; error?: string };
      if (!res.ok || !data.admin) {
        showToast(data.error || 'Admin qo‘shib bo‘lmadi');
        return false;
      }
      await refreshRoster(authToken);
      appendAudit('ADMIN_TAYINLANDI', `${data.admin.login} (${rank})`);
      showToast(t.adminApprove);
      return true;
    } catch {
      showToast('Server xatoligi');
      return false;
    }
  };

  const handleRemoveAdmin = async (emailOrLogin: string): Promise<void> => {
    if (!isRealOwner || !authToken) return;
    const match = remoteAdmins.find(
      (a) => a.email.toLowerCase() === emailOrLogin.toLowerCase() || a.login === emailOrLogin
    );
    const key = match?.login || emailOrLogin.replace(/@qalqon\.local$/i, '');
    try {
      const res = await fetch(`/api/auth/admins/${encodeURIComponent(key)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setRemoteAdmins((prev) =>
          prev.filter((a) => a.email.toLowerCase() !== emailOrLogin.toLowerCase() && a.login !== key)
        );
        appendAudit('ADMIN_OLIB_TASHLANDI', key);
        showToast(t.adminRemove);
      }
    } catch {
      showToast('Server xatoligi');
    }
  };

  const handleAddApprovedUser = async (
    loginOrEmail: string,
    name: string,
    unit: string,
    rank: string,
    position: string,
    password?: string
  ): Promise<boolean> => {
    if (!isRealOwner || !authToken) return false;
    try {
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          login: loginOrEmail.trim().toLowerCase(),
          fullName: name.trim() || 'Xizmatchi',
          unit: unit.trim(),
          rank: rank.trim(),
          position: position.trim(),
          password: password || '',
        }),
      });
      const data = (await res.json()) as { user?: AuthAccount; error?: string };
      if (!res.ok || !data.user) {
        showToast(data.error || 'Foydalanuvchi qo‘shib bo‘lmadi');
        return false;
      }
      await refreshRoster(authToken);
      appendAudit('USER_TASDIQLANDI', data.user.login);
      showToast(t.adminApprove);
      return true;
    } catch {
      showToast('Server xatoligi');
      return false;
    }
  };

  const handleRemoveApprovedUser = async (emailOrLogin: string): Promise<void> => {
    if (!isRealOwner || !authToken) return;
    const match = approvedUsers.find(
      (u) => u.email.toLowerCase() === emailOrLogin.toLowerCase() || u.login === emailOrLogin
    );
    const key = match?.login || emailOrLogin.replace(/@qalqon\.local$/i, '');
    try {
      const res = await fetch(`/api/auth/users/${encodeURIComponent(key)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setApprovedUsers((prev) =>
          prev.filter((u) => u.email.toLowerCase() !== emailOrLogin.toLowerCase() && u.login !== key)
        );
        appendAudit('USER_OLIB_TASHLANDI', key);
        showToast(t.adminRemove);
      }
    } catch {
      showToast('Server xatoligi');
    }
  };

  const handleAccessRequestDecision = async (
    req: AccessRequestRecord,
    decision: 'approved' | 'rejected',
    grantAdmin = false
  ): Promise<void> => {
    if (!isRealOwner || !authToken) return;
    const rank = req.militaryRank ?? '';

    if (decision === 'approved' && grantAdmin) {
      if (!canAddAdmin(remoteAdmins)) {
        showToast(`${t.adminMaxReached} (${MAX_ADMINS}/${MAX_ADMINS})`);
        return;
      }
      if (!isOfficerRank(rank)) {
        showToast(t.reqOfficerOnlyNote);
        return;
      }
    }

    try {
      const res = await fetch(`/api/auth/requests/${encodeURIComponent(req.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: decision }),
      });
      if (!res.ok) return;
      setAccessRequests((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, status: decision } : r))
      );
      appendAudit(
        `MUROJAAT_${decision.toUpperCase()}${grantAdmin ? '_ADMIN' : ''}`,
        req.email
      );
      showToast(decision === 'approved' ? t.adminApprove : t.adminReject);
    } catch {
      showToast('Server xatoligi');
    }
  };

  const handleExportCsv = () => {
    downloadFile('qalqon-5000-savollar.csv', buildCsvExport(approved), 'text/csv;charset=utf-8;');
    showToast('CSV ✓');
  };

  const handleExportJson = () => {
    downloadFile(
      'qalqon-backup-2026.json',
      JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2),
      'application/json'
    );
    showToast('JSON ✓');
  };

  const handleResetLocalProgress = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    setState(createInitialState());
    setSession(EMPTY_SESSION);
    showToast(t.adminReset);
  };

  // Loading shell while checking server auth status
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#07100D] flex flex-col items-center justify-center gap-4 text-[#D6C7A9]">
        <TsLogo size={52} />
        <div className="text-sm font-extrabold tracking-[0.2em] text-[#E7C46A]">
          QALQON...
        </div>
      </div>
    );
  }

  // Optional Login Screen (only shown when user clicks "Tizimga kirish" or opens Admin)
  if (showLogin && !isAuthorized) {
    return (
      <>
        <LoginGate
          t={t}
          lang={state.lang}
          authLoading={authLoading}
          authError={authError}
          onLangChange={handleLangChange}
          onSignIn={handleSignIn}
          onBack={() => setShowLogin(false)}
        />
        <Toast message={toastMsg ? localizeText(toastMsg, state.lang) : null} />
      </>
    );
  }

  const lastTestScore110 =
    state.history.find((h) => typeof h.weightedScore === 'number')?.weightedScore ?? undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#07100D]">
      <ConfettiCanvas trigger={confettiTrigger} />

      <Navbar
        activePage={page}
        t={t}
        lang={state.lang}
        effectiveRole={effectiveRole}
        isRealOwner={isRealOwner}
        isAuthenticated={isAuthorized}
        userEmail={
          authUser
            ? authUser.role === 'OWNER'
              ? authUser.login
              : `${authUser.login} (${authUser.rank})`
            : ''
        }
        onNavigate={navigate}
        onLangChange={handleLangChange}
        onPreviewRoleChange={handlePreviewRoleChange}
        onStartExam={startExam100}
        onSignOut={() => void handleSignOut()}
        onOpenLogin={() => setShowLogin(true)}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomeView
            t={t}
            lang={state.lang}
            approvedCount={approved.length}
            pendingCount={pending.length}
            streak={state.streak}
            xp={state.xp}
            lastTestScore110={lastTestScore110}
            isAuthenticated={isAuthorized}
            onStartDiagnostic20={startDiagnostic20}
            onStartExam100={startExam100}
            onStartDaily10={startDaily10}
            onStartTicket1={() => handleLaunchNumberedTicket(1, 'full50', 1)}
            onNavigate={navigate}
            onPracticeTopic={(id) => handlePracticeTopic(id, 10)}
            onOpenLogin={() => setShowLogin(true)}
          />
        )}

        {page === 'topics' && (
          <TopicsView
            t={t}
            lang={state.lang}
            approvedQuestions={approved}
            mistakes={state.mistakes}
            onPracticeTopic={(id) => handlePracticeTopic(id, 25)}
          />
        )}

        {page === 'tickets' && (
          <TicketsView
            t={t}
            lang={state.lang}
            questions={approved}
            approvedCount={approved.length}
            onLaunchNumberedTicket={handleLaunchNumberedTicket}
          />
        )}

        {page === 'exam' && (
          <ExamView
            t={t}
            lang={state.lang}
            session={session}
            totalXp={state.xp}
            soundEnabled={state.soundEnabled ?? true}
            bookmarks={state.bookmarks}
            notes={state.notes}
            onToggleMode={() => setSession((prev) => ({ ...prev, instant: !prev.instant }))}
            onToggleSound={handleToggleSound}
            onTogglePerQTimer={() =>
              setSession((prev) => ({
                ...prev,
                usePerQuestionTimer: !prev.usePerQuestionTimer,
                perQuestionRemaining: prev.perQuestionLimit,
              }))
            }
            onResetExam={startExam100}
            onGoIndex={handleGoIndex}
            onSelectAnswer={handleSelectAnswer}
            onToggleFlag={handleToggleFlag}
            onToggleBookmark={handleToggleBookmark}
            onSaveNote={handleSaveNote}
            onSubmitReport={handleSubmitReport}
            onFinishExam={() => finishExamSession(session)}
            onRetryMistakes={(wrongItems) =>
              startExam(
                wrongItems,
                'Xatolarni qayta ishlash',
                true,
                Math.max(300, wrongItems.length * PER_QUESTION_LIMIT_SEC),
                PER_QUESTION_LIMIT_SEC
              )
            }
            onGoDashboard={() => navigate('dashboard')}
          />
        )}

        {page === 'encyclopedia' && (
          <EncyclopediaView t={t} lang={state.lang} onPracticeTopic={handlePracticeTopic} />
        )}

        {page === 'study' && (
          <StudyView
            t={t}
            lang={state.lang}
            approvedQuestions={approved}
            allQuestions={allQuestions}
            bookmarks={state.bookmarks}
            mistakes={state.mistakes}
            notes={state.notes}
            xp={state.xp}
            streak={state.streak}
            onRateFlash={handleRateFlash}
            onRemoveBookmark={handleToggleBookmark}
            onRetryMistakes={(items) =>
              startExam(
                items,
                'Xatolar daftari',
                true,
                Math.max(300, items.length * PER_QUESTION_LIMIT_SEC),
                PER_QUESTION_LIMIT_SEC
              )
            }
            onSaveNote={handleSaveNote}
          />
        )}

        {page === 'dashboard' && (
          <DashboardView
            t={t}
            lang={state.lang}
            history={state.history}
            xp={state.xp}
            streak={state.streak}
            onPracticeSection={handlePracticeSection}
            onPracticeWeak={() => {
              const items = buildWeakAreaQuiz(approved, state.mistakes, 20);
              startExam(
                items,
                'Zaif mavzular mashqi',
                true,
                items.length * PER_QUESTION_LIMIT_SEC,
                PER_QUESTION_LIMIT_SEC
              );
            }}
          />
        )}

        {page === 'admin' && (
          <AdminView
            t={t}
            lang={state.lang}
            isRealOwner={isRealOwner}
            effectiveRole={effectiveRole}
            pendingQuestions={pending}
            admins={remoteAdmins}
            approvedUsers={approvedUsers}
            accessRequests={accessRequests}
            audit={state.audit}
            reports={state.reports}
            onModerateQuestion={handleModerateQuestion}
            onAddQuestion={handleAddQuestion}
            onAddAdmin={handleAddAdmin}
            onRemoveAdmin={handleRemoveAdmin}
            onAddApprovedUser={handleAddApprovedUser}
            onRemoveApprovedUser={handleRemoveApprovedUser}
            onHandleAccessRequest={handleAccessRequestDecision}
            onExportCsv={handleExportCsv}
            onExportJson={handleExportJson}
            onResetLocalProgress={handleResetLocalProgress}
          />
        )}
        {page === 'legal' && (
          <LegalView
            lang={state.lang}
            onResetLocalData={handleResetLocalProgress}
            onGoHome={() => navigate('home')}
          />
        )}
      </main>

      {/* 4-column Deep Green-Black Tactical Footer */}
      <footer className="border-t border-[#D4A843]/15 bg-[#07100D] py-12 mt-14 no-print">
        <div className="max-w-[1240px] mx-auto px-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <TsLogo size={38} />
                <div>
                  <div className="text-[#E7C46A] font-extrabold tracking-[0.14em]">QALQON</div>
                  <div className="text-[11px] font-semibold text-[#49A57D]">{t.brandSub}</div>
                </div>
              </div>
              <p className="text-xs text-[#A8B6AD] leading-relaxed">{localizeText(LEGAL_META.disclaimer, state.lang)}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#D4A843] mb-3">
                {t.footerColPlatform}
              </h4>
              <ul className="space-y-2 text-xs text-[#A8B6AD]">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="hover:text-[#F5F2EB] transition-colors cursor-pointer">
                    {t.navHome}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('topics')} className="hover:text-[#F5F2EB] transition-colors cursor-pointer">
                    {t.navTopics}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('tickets')} className="hover:text-[#F5F2EB] transition-colors cursor-pointer">
                    {t.navTickets}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('encyclopedia')} className="hover:text-[#F5F2EB] transition-colors cursor-pointer">
                    {t.navEnc}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('legal')} className="hover:text-[#E7C46A] transition-colors cursor-pointer">
                    {localizeText('Huquqiy va maxfiylik', state.lang)}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#D6C7A9] mb-3">
                {t.footerColSections}
              </h4>
              <ul className="space-y-2 text-xs text-[#A8B6AD]">
                {SECTION_ORDER.map((sec) => (
                  <li key={sec}>
                    <button
                      type="button"
                      onClick={() => handlePracticeSection(sec)}
                      className="hover:text-[#F5F2EB] transition-colors cursor-pointer"
                    >
                      {t.sections[sec]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#49A57D] mb-3">
                {t.footerColSupport}
              </h4>
              <p className="text-xs text-[#A8B6AD] leading-relaxed mb-3">
                {localizeText("Xato haqida xabar berish va takliflar uchun:", state.lang)}
              </p>
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="font-mono-num text-xs font-semibold text-[#E7C46A] hover:underline"
              >
                {OWNER_EMAIL}
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E9E95]">
            <div>
              <span className="font-extrabold text-[#E7C46A]">QALQON</span> · 5 000 · 100×50 · 24 · {LEGAL_META.updatedAt}
            </div>
            <div className="font-semibold text-[#A8B6AD]">{t.footerCopyright}</div>
          </div>
        </div>
      </footer>

      <Toast message={toastMsg ? localizeText(toastMsg, state.lang) : null} />
    </div>
  );
}
