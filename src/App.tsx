/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { DashboardView } from './components/DashboardView';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ExamView } from './components/ExamView';
import { HomeView } from './components/HomeView';
import { LoginGate } from './components/LoginGate';
import { Navbar } from './components/Navbar';
import { StudyView } from './components/StudyView';
import { TicketsView } from './components/TicketsView';
import { Toast } from './components/Toast';
import { TopicsView } from './components/TopicsView';
import { TsLogo } from './components/TsLogo';
import { TRANSLATIONS } from './data/i18n';
import { getCanonical10kQuestions } from './data/questionBank';
import {
  PENDING_REVIEW_QUESTIONS,
  SECTION_ORDER,
  STORAGE_KEY,
  createInitialState,
} from './data/seed';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  facebookProvider,
  googleProvider,
  handleFirestoreError,
  microsoftProvider,
  testConnection,
  toEmailKey,
} from './firebase/config';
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
  buildNumberedTicket100,
  canAddAdmin,
  computeExamResults,
  formatAuditTimestamp,
  generateReconciliationCsv,
  getApprovedQuestions,
  getPendingQuestions,
  getSplitDurationMinutes,
  loadPersistedState,
  persistState,
} from './utils/qalqonLogic';

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const EMPTY_SESSION: ExamSession = {
  active: false,
  items: [],
  title: 'Demo imtihon (10 savol)',
  instant: true,
  idx: 0,
  answers: {},
  flagged: {},
  remaining: 600,
  finished: false,
  timeSpent: {},
};

function sanitizeForProviderError(err: unknown, providerName: string, lang: LangCode): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
    return lang === 'ru'
      ? 'Окно входа было закрыто.'
      : lang === 'en'
        ? 'Sign-in window was closed.'
        : 'Kiriş oynasi yopildi.';
  }
  if (
    msg.includes('operation-not-allowed') ||
    msg.includes('configuration-not-found') ||
    msg.includes('unsupported-first-factor')
  ) {
    return lang === 'ru'
      ? `Провайдер ${providerName} ещё не включён в консоли Firebase Authentication. Владелец может активировать его в настройках проекта.`
      : lang === 'en'
        ? `${providerName} sign-in is not yet enabled in Firebase Console Authentication. The owner can enable it there.`
        : `${providerName} orqali kiriş Firebase Console Authentication bölimida hali yoqilmagan. Hozirça Google orqali kiring yoki Ega uni yoqib qöyishi kerak.`;
  }
  if (msg.includes('popup-blocked')) {
    return lang === 'ru'
      ? 'Браузер заблокировал всплывающее окно. Разрешите всплывающие окна.'
      : lang === 'en'
        ? 'Browser blocked the sign-in popup. Please allow popups.'
        : 'Brauzer kiriş oynasini blokladi. Qalqib çiquvçi oynalarga ruxsat bering.';
  }
  return `${providerName}: ${msg}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [page, setPage] = useState<PageId>('home');
  const [session, setSession] = useState<ExamSession>(EMPTY_SESSION);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Firebase Auth & RBAC state
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessChecked, setAccessChecked] = useState(false);
  const [isRemoteAdmin, setIsRemoteAdmin] = useState(false);
  const [isRemoteApproved, setIsRemoteApproved] = useState(false);

  // Firestore-backed collections
  const [remoteAdmins, setRemoteAdmins] = useState<AdminMember[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUserRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [remoteAudit, setRemoteAudit] = useState<AuditEntry[]>([]);
  const [remoteReports, setRemoteReports] = useState<ReportEntry[]>([]);

  const toastTimerRef = useRef<number | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const saveProgressTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  }, []);

  // Memoize the 10,000 canonical atomic questions in memory (never stored in localStorage/Firestore)
  const canonical10k = useMemo(() => getCanonical10kQuestions(), []);

  // Combined question pool merging 10k canonical + pending review (with overrides) + custom questions
  const allQuestions = useMemo<Question[]>(() => {
    const pendingWithOverrides = PENDING_REVIEW_QUESTIONS.map((q) => ({
      ...q,
      status: state.moderatedOverrides[q.id] ?? q.status,
    }));
    const customWithOverrides = state.customQuestions.map((q) => ({
      ...q,
      status: state.moderatedOverrides[q.id] ?? q.status,
    }));
    return [...customWithOverrides, ...pendingWithOverrides, ...canonical10k];
  }, [canonical10k, state.customQuestions, state.moderatedOverrides]);

  const approved = useMemo(() => getApprovedQuestions(allQuestions), [allQuestions]);
  const pending = useMemo(() => getPendingQuestions(allQuestions), [allQuestions]);
  const t = TRANSLATIONS[state.lang] ?? TRANSLATIONS['uz-latn'];

  // Persist lightweight deltas to localStorage
  useEffect(() => {
    persistState(state);
  }, [state]);

  // Initial Firestore connectivity probe
  useEffect(() => {
    void testConnection();
  }, []);

  // Strict real owner check (must have verified email === botguest656@gmail.com)
  const isRealOwner = useMemo(() => {
    if (!fbUser?.email || !fbUser.emailVerified) return false;
    return fbUser.email.trim().toLowerCase() === OWNER_EMAIL;
  }, [fbUser]);

  const isAuthorized = isRealOwner || isRemoteAdmin || isRemoteApproved;

  // Resolve effective role: only real Owner can preview ADMIN/USER roles
  const effectiveRole: UserRole = useMemo(() => {
    if (isRealOwner) {
      if (state.previewRole === 'ADMIN' || state.previewRole === 'USER') {
        return state.previewRole;
      }
      return 'OWNER';
    }
    if (isRemoteAdmin) return 'ADMIN';
    if (isRemoteApproved) return 'USER';
    return 'GUEST';
  }, [isRealOwner, isRemoteAdmin, isRemoteApproved, state.previewRole]);

  // Firebase Auth listener + RBAC lookup
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      setAuthError(null);
      setAccessChecked(false);
      setIsRemoteAdmin(false);
      setIsRemoteApproved(false);

      if (!user) {
        setAuthReady(true);
        setAccessChecked(true);
        return;
      }

      const emailLower = user.email?.trim().toLowerCase() ?? '';
      const ownerMatch = user.emailVerified && emailLower === OWNER_EMAIL;

      try {
        if (!ownerMatch && user.emailVerified && emailLower) {
          const key = toEmailKey(emailLower);
          const [admSnap, usrSnap] = await Promise.all([
            getDoc(doc(db, 'admins', key)).catch(() => null),
            getDoc(doc(db, 'approvedUsers', key)).catch(() => null),
          ]);
          if (admSnap?.exists()) setIsRemoteAdmin(true);
          if (usrSnap?.exists()) setIsRemoteApproved(true);
        }

        // Load user progress from Firestore if present
        const profileSnap = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
        if (profileSnap?.exists()) {
          const data = profileSnap.data();
          setState((prev) => ({
            ...prev,
            xp: typeof data.xp === 'number' ? data.xp : prev.xp,
            streak: typeof data.streak === 'number' ? data.streak : prev.streak,
            bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : prev.bookmarks,
            mistakes: Array.isArray(data.mistakes) ? data.mistakes : prev.mistakes,
            history: Array.isArray(data.history) ? data.history : prev.history,
            notes: data.notes && typeof data.notes === 'object' ? data.notes : prev.notes,
            srs: data.srs && typeof data.srs === 'object' ? data.srs : prev.srs,
          }));
        }
      } catch (err) {
        console.error('RBAC check failed:', err);
      } finally {
        setAuthReady(true);
        setAccessChecked(true);
      }
    });
    return () => unsub();
  }, []);

  // Load Owner/Admin collections after authorization
  const refreshAdminCollections = useCallback(async () => {
    if (!fbUser || !isAuthorized) return;

    try {
      // Custom questions (readable by all approved users)
      const qSnap = await getDocs(query(collection(db, 'customQuestions'), limit(100)));
      const loadedCustom: Question[] = qSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          text: String(data.text ?? ''),
          type: 'single',
          options: Array.isArray(data.options) ? data.options.map(String) : [],
          answer: String(data.answer ?? ''),
          aliases: [],
          rejected: [],
          topic: String(data.topic ?? ''),
          section: (data.section as SectionKey) ?? 'COMBAT',
          difficulty: 2,
          status: (data.status as QuestionStatus) ?? 'pending',
          confidence: 0.9,
          explanation: String(data.explanation ?? ''),
          source: String(data.source ?? 'Firestore'),
        };
      });
      if (loadedCustom.length > 0) {
        setState((prev) => ({ ...prev, customQuestions: loadedCustom }));
      }
    } catch {
      // Ignore if rules block before verification
    }

    if (isRealOwner || isRemoteAdmin) {
      try {
        const [auditSnap, repSnap] = await Promise.all([
          getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40))),
          getDocs(query(collection(db, 'errorReports'), orderBy('createdAt', 'desc'), limit(40))),
        ]);
        setRemoteAudit(
          auditSnap.docs.map((d) => {
            const x = d.data();
            const tsVal = x.createdAt?.toDate ? x.createdAt.toDate() : new Date();
            return {
              ts: formatAuditTimestamp(tsVal),
              actor: String(x.actor ?? 'Admin'),
              action: String(x.action ?? ''),
              detail: String(x.detail ?? ''),
            };
          })
        );
        setRemoteReports(
          repSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              qId: String(x.qId ?? ''),
              reason: String(x.reason ?? ''),
              status: String(x.status ?? 'Yangi'),
            };
          })
        );
      } catch (err) {
        console.error('Admin logs read error:', err);
      }
    }

    if (isRealOwner) {
      try {
        const [admSnap, usrSnap, reqSnap] = await Promise.all([
          getDocs(query(collection(db, 'admins'), limit(50))),
          getDocs(query(collection(db, 'approvedUsers'), limit(200))),
          getDocs(query(collection(db, 'accessRequests'), orderBy('createdAt', 'desc'), limit(100))),
        ]);
        setRemoteAdmins(
          admSnap.docs.map((d) => {
            const x = d.data();
            return {
              email: String(x.email ?? ''),
              name: String(x.name ?? 'Admin'),
              role: 'ADMIN',
              addedBy: String(x.addedBy ?? OWNER_EMAIL),
            };
          })
        );
        setApprovedUsers(
          usrSnap.docs.map((d) => {
            const x = d.data();
            return {
              email: String(x.email ?? ''),
              name: String(x.name ?? ''),
              unit: x.unit ? String(x.unit) : undefined,
              addedBy: String(x.addedBy ?? OWNER_EMAIL),
            };
          })
        );
        setAccessRequests(
          reqSnap.docs.map((d) => {
            const x = d.data();
            const tsVal = x.createdAt?.toDate ? x.createdAt.toDate() : undefined;
            return {
              id: d.id,
              email: String(x.email ?? ''),
              fullName: String(x.fullName ?? ''),
              unit: x.unit ? String(x.unit) : undefined,
              message: x.message ? String(x.message) : undefined,
              status: (x.status as 'pending' | 'approved' | 'rejected') ?? 'pending',
              createdAt: tsVal ? formatAuditTimestamp(tsVal) : undefined,
            };
          })
        );
      } catch (err) {
        console.error('Owner collections read error:', err);
      }
    }
  }, [fbUser, isAuthorized, isRealOwner, isRemoteAdmin]);

  useEffect(() => {
    if (authReady && accessChecked && isAuthorized) {
      void refreshAdminCollections();
    }
  }, [authReady, accessChecked, isAuthorized, refreshAdminCollections]);

  // Debounced save of user progress to Firestore users/{uid}
  useEffect(() => {
    if (!fbUser || !isAuthorized) return;
    if (saveProgressTimerRef.current !== null) {
      window.clearTimeout(saveProgressTimerRef.current);
    }
    saveProgressTimerRef.current = window.setTimeout(async () => {
      try {
        const ref = doc(db, 'users', fbUser.uid);
        const existingSnap = await getDoc(ref).catch(() => null);
        const payload = {
          uid: fbUser.uid,
          email: fbUser.email ?? 'unknown@user',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Xizmatçi',
          xp: Math.floor(state.xp),
          streak: Math.floor(state.streak),
          bookmarks: state.bookmarks.slice(0, 400),
          mistakes: state.mistakes.slice(0, 800),
          history: state.history.slice(0, 60),
          notes: state.notes,
          srs: state.srs,
          updatedAt: serverTimestamp(),
        };
        if (existingSnap?.exists()) {
          const { uid: _u, email: _e, ...updateFields } = payload;
          await updateDoc(ref, updateFields);
        } else {
          await setDoc(ref, payload);
        }
      } catch (err) {
        console.error('Progress sync warning:', err);
      }
    }, 1800);
    return () => {
      if (saveProgressTimerRef.current !== null) {
        window.clearTimeout(saveProgressTimerRef.current);
      }
    };
  }, [fbUser, isAuthorized, state.xp, state.streak, state.bookmarks, state.mistakes, state.history, state.notes, state.srs]);

  // Exam countdown timer
  useEffect(() => {
    if (!session.active || session.finished || page !== 'exam') return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (!prev.active || prev.finished) return prev;
        if (prev.remaining <= 1) return { ...prev, remaining: 0 };
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.active, session.finished, page]);

  const finishExamSession = useCallback((targetSession: ExamSession) => {
    const res = computeExamResults(targetSession.items, targetSession.answers);
    setSession({ ...targetSession, finished: true });

    setState((prev) => {
      const nextMistakes = new Set(prev.mistakes);
      res.wrongItems.forEach((q) => nextMistakes.add(q.id));
      return {
        ...prev,
        xp: prev.xp + res.xpEarned,
        mistakes: Array.from(nextMistakes).slice(0, 800),
        history: [
          {
            date: new Date().toISOString().slice(0, 10),
            mode: targetSession.title,
            score: res.correct,
            total: res.total,
            pct: res.pct,
            sections: res.breakdown,
          },
          ...prev.history,
        ].slice(0, 60),
      };
    });

    if (res.passed) {
      setConfettiTrigger((c) => c + 1);
    }
  }, []);

  useEffect(() => {
    if (session.active && !session.finished && session.remaining === 0) {
      finishExamSession(session);
    }
  }, [session, finishExamSession]);

  const handleSignInWithProvider = async (
    provider: typeof googleProvider | typeof facebookProvider | typeof microsoftProvider,
    label: string
  ) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(sanitizeForProviderError(err, label, state.lang));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setPage('home');
    setSession(EMPTY_SESSION);
  };

  const handleSubmitAccessRequest = async (payload: {
    fullName: string;
    email: string;
    unit: string;
    message: string;
  }): Promise<boolean> => {
    try {
      const reqId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const docData: Record<string, unknown> = {
        email: payload.email.trim().toLowerCase(),
        fullName: payload.fullName.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
      };
      if (payload.unit) docData.unit = payload.unit;
      if (payload.message) docData.message = payload.message;
      await setDoc(doc(db, 'accessRequests', reqId), docData);
      showToast(t.reqSent);
      return true;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'accessRequests');
      } catch {
        setAuthError(
          state.lang === 'ru'
            ? 'Не удалось отправить заявку. Напишите напрямую владельцу: botguest656@gmail.com'
            : state.lang === 'en'
              ? 'Could not send request. Please email owner directly: botguest656@gmail.com'
              : 'Murojaatni yuborib bölmadi. Ega bilan bevosita boğlaning: botguest656@gmail.com'
        );
      }
      return false;
    }
  };

  const startExam = useCallback(
    (items: Question[], title: string, instant = true, durationSec = 600) => {
      questionStartRef.current = Date.now();
      setSession({
        active: true,
        items,
        title,
        instant,
        idx: 0,
        answers: {},
        flagged: {},
        remaining: durationSec,
        finished: false,
        timeSpent: {},
      });
      setPage('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const navigate = useCallback(
    (target: PageId) => {
      setPage(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (target === 'exam' && !session.active) {
        startExam(approved.slice(0, 10), 'Demo imtihon (10 savol)', true, 600);
      }
    },
    [approved, session.active, startExam]
  );

  const handleLangChange = (lang: LangCode) => {
    setState((prev) => ({ ...prev, lang }));
  };

  const handlePreviewRoleChange = (nextRole: UserRole) => {
    if (!isRealOwner) return;
    setState((prev) => ({ ...prev, previewRole: nextRole === 'OWNER' ? null : nextRole }));
    const lbl = nextRole === 'OWNER' ? t.roleOwner : nextRole === 'ADMIN' ? t.roleAdmin : t.roleUser;
    showToast(`${t.roleLabel}: ${lbl}`);
  };

  const handlePracticeTopic = (topicId: string) => {
    const pool = approved.filter((q) => q.topic === topicId);
    if (pool.length === 0) {
      showToast('Bu bölimdagi savollar hozirça tekşiruv navbatida.');
      return;
    }
    const batch = pool.slice(0, 25);
    startExam(batch, `${topicId} — Maşq (25)`, true, Math.max(300, batch.length * 60));
  };

  const handlePracticeSection = (section: SectionKey) => {
    const pool = approved.filter((q) => q.section === section).slice(0, 25);
    if (pool.length === 0) return;
    startExam(pool, t.sections[section], true, 900);
  };

  const handleLaunchNumberedTicket = (
    ticketNum: number,
    splitMode: TicketSplitMode,
    part: number
  ) => {
    const items = buildNumberedTicket100(allQuestions, ticketNum, splitMode, part);
    const mins = getSplitDurationMinutes(splitMode);
    const partLabel =
      splitMode === 'full100'
        ? `Bilet №${ticketNum} (100)`
        : splitMode === 'split50'
          ? `Bilet №${ticketNum} — ${part}-qism (50)`
          : `Bilet №${ticketNum} — ${part}-qism (25)`;
    startExam(items, partLabel, false, mins * 60);
  };

  const handleGoIndex = (newIdx: number) => {
    const elapsed = Date.now() - questionStartRef.current;
    questionStartRef.current = Date.now();
    setSession((prev) => ({
      ...prev,
      idx: newIdx,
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

  const appendAudit = async (action: string, detail: string) => {
    const actor = isRealOwner ? 'Owner' : 'Admin';
    const localEntry: AuditEntry = { ts: formatAuditTimestamp(), actor, action, detail };
    setRemoteAudit((prev) => [localEntry, ...prev]);
    setState((prev) => ({ ...prev, audit: [localEntry, ...prev.audit].slice(0, 50) }));
    try {
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'auditLogs', logId), {
        actor,
        action,
        detail: detail.slice(0, 380),
        createdAt: serverTimestamp(),
      });
    } catch {
      // Ignore if rules block during preview
    }
  };

  const handleSubmitReport = (qId: string, reason: string) => {
    const localRep: ReportEntry = { id: `rep_${Date.now()}`, qId, reason, status: 'Yangi' };
    setRemoteReports((prev) => [localRep, ...prev]);
    setState((prev) => ({ ...prev, reports: [localRep, ...prev.reports].slice(0, 50) }));
    if (fbUser) {
      void setDoc(doc(db, 'errorReports', localRep.id), {
        qId,
        reason: reason.slice(0, 580),
        status: 'Yangi',
        reporterUid: fbUser.uid,
        createdAt: serverTimestamp(),
      }).catch(() => null);
    }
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
    if (id.startsWith('cq_')) {
      void updateDoc(doc(db, 'customQuestions', id), { status }).catch(() => null);
    }
    void appendAudit(status === 'approved' ? 'SAVOL_TASDIQLANDI' : 'SAVOL_RAD_ETILDI', id);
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
    if (fbUser) {
      void setDoc(doc(db, 'customQuestions', qId), {
        text: payload.text.slice(0, 480),
        answer: payload.answer.slice(0, 190),
        options,
        topic: payload.topic,
        section: payload.section,
        status: nextStatus,
        explanation: (payload.explanation || 'Admin').slice(0, 580),
        source: 'Admin CRUD',
        createdBy: fbUser.uid,
        createdAt: serverTimestamp(),
      }).catch(() => null);
    }
    void appendAudit('SAVOL_QÖŞILDI', payload.text.slice(0, 60));
    showToast(t.studySave);
  };

  const handleAddAdmin = async (email: string, name: string): Promise<boolean> => {
    if (!isRealOwner) return false;
    if (!canAddAdmin(remoteAdmins)) return false;
    const key = toEmailKey(email);
    try {
      await setDoc(doc(db, 'admins', key), {
        email: email.trim().toLowerCase(),
        name: name.trim() || 'Admin',
        role: 'ADMIN',
        addedBy: OWNER_EMAIL,
        createdAt: serverTimestamp(),
      });
      setRemoteAdmins((prev) => [
        ...prev.filter((a) => a.email !== email),
        { email, name, role: 'ADMIN', addedBy: OWNER_EMAIL },
      ]);
      void appendAudit('ADMIN_TAYINLANDI', email);
      showToast(t.adminApprove);
      return true;
    } catch (err) {
      console.error(err);
      showToast('Firestore error');
      return false;
    }
  };

  const handleRemoveAdmin = async (email: string): Promise<void> => {
    if (!isRealOwner) return;
    try {
      await deleteDoc(doc(db, 'admins', toEmailKey(email)));
      setRemoteAdmins((prev) => prev.filter((a) => a.email !== email));
      void appendAudit('ADMIN_OLIB_TAŞLANDI', email);
      showToast(t.adminRemove);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddApprovedUser = async (
    email: string,
    name: string,
    unit: string
  ): Promise<boolean> => {
    if (!isRealOwner) return false;
    const key = toEmailKey(email);
    try {
      const payload: Record<string, unknown> = {
        email: email.trim().toLowerCase(),
        name: name.trim() || 'Xizmatçi',
        addedBy: OWNER_EMAIL,
        createdAt: serverTimestamp(),
      };
      if (unit) payload.unit = unit;
      await setDoc(doc(db, 'approvedUsers', key), payload);
      setApprovedUsers((prev) => [
        ...prev.filter((u) => u.email !== email),
        { email, name, unit: unit || undefined, addedBy: OWNER_EMAIL },
      ]);
      void appendAudit('USER_TASDIQLANDI', email);
      showToast(t.adminApprove);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleRemoveApprovedUser = async (email: string): Promise<void> => {
    if (!isRealOwner) return;
    try {
      await deleteDoc(doc(db, 'approvedUsers', toEmailKey(email)));
      setApprovedUsers((prev) => prev.filter((u) => u.email !== email));
      void appendAudit('USER_OLIB_TAŞLANDI', email);
      showToast(t.adminRemove);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccessRequestDecision = async (
    req: AccessRequestRecord,
    decision: 'approved' | 'rejected'
  ): Promise<void> => {
    if (!isRealOwner) return;
    try {
      await updateDoc(doc(db, 'accessRequests', req.id), { status: decision });
      if (decision === 'approved') {
        await handleAddApprovedUser(req.email, req.fullName, req.unit ?? '');
      }
      setAccessRequests((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, status: decision } : r))
      );
      void appendAudit(`MUROJAAT_${decision.toUpperCase()}`, req.email);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCsv = () => {
    downloadFile('qalqon-tahlil-hisoboti.csv', generateReconciliationCsv(), 'text/csv;charset=utf-8;');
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
    } catch {
      // Ignore storage error
    }
    setState(createInitialState());
    showToast(t.adminReset);
  };

  // Show loading shell while checking auth state
  if (!authReady || !accessChecked) {
    return (
      <div className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center gap-4 text-slate-300">
        <TsLogo size={48} />
        <div className="text-sm font-semibold tracking-wider text-[#E8C56E]">QALQON...</div>
      </div>
    );
  }

  // Outer Restricted Login Gate (unauthenticated OR signed in but not yet approved by owner)
  if (!fbUser || !isAuthorized) {
    return (
      <>
        <LoginGate
          t={t}
          lang={state.lang}
          mode={fbUser ? 'pending' : 'unauthenticated'}
          signedInEmail={fbUser?.email}
          authLoading={authLoading}
          authError={authError}
          onLangChange={handleLangChange}
          onSignInGoogle={() => void handleSignInWithProvider(googleProvider, 'Google')}
          onSignInFacebook={() => void handleSignInWithProvider(facebookProvider, 'Facebook')}
          onSignInMicrosoft={() => void handleSignInWithProvider(microsoftProvider, 'Microsoft 365')}
          onSignOut={() => void handleSignOut()}
          onSubmitAccessRequest={handleSubmitAccessRequest}
        />
        <Toast message={toastMsg} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ConfettiCanvas trigger={confettiTrigger} />

      <Navbar
        activePage={page}
        t={t}
        lang={state.lang}
        effectiveRole={effectiveRole}
        isRealOwner={isRealOwner}
        userEmail={fbUser.email ?? ''}
        onNavigate={navigate}
        onLangChange={handleLangChange}
        onPreviewRoleChange={handlePreviewRoleChange}
        onStartExam={() =>
          startExam(approved.slice(0, 10), 'Tezkor start (10 savol)', true, 600)
        }
        onSignOut={() => void handleSignOut()}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomeView
            t={t}
            lang={state.lang}
            approvedCount={approved.length}
            pendingCount={pending.length}
            onStartQuickExam={() =>
              startExam(approved.slice(0, 10), 'Tezkor start (10 savol)', true, 600)
            }
            onStartDaily10={() =>
              startExam(approved.slice(0, 10), 'Kunlik 10 savol', true, 600)
            }
            onStartTicket1={() => handleLaunchNumberedTicket(1, 'split25', 1)}
            onNavigate={navigate}
            onPracticeTopic={handlePracticeTopic}
          />
        )}

        {page === 'topics' && (
          <TopicsView
            t={t}
            lang={state.lang}
            approvedQuestions={approved}
            mistakes={state.mistakes}
            onPracticeTopic={handlePracticeTopic}
          />
        )}

        {page === 'tickets' && (
          <TicketsView
            t={t}
            lang={state.lang}
            questions={allQuestions}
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
            bookmarks={state.bookmarks}
            notes={state.notes}
            onToggleMode={() => setSession((prev) => ({ ...prev, instant: !prev.instant }))}
            onResetDemo={() =>
              startExam(approved.slice(0, 10), 'Demo imtihon (10 savol)', session.instant, 600)
            }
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
                'Xatolarni qayta işlaş',
                true,
                Math.max(300, wrongItems.length * 60)
              )
            }
            onGoDashboard={() => navigate('dashboard')}
            onNotify={showToast}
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
            onRetryMistakes={(items) => startExam(items, 'Xatolar daftari', true, 600)}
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
            onPracticeWeak={() =>
              startExam(approved.slice(0, 10), 'Zaif mavzular maşqi', true, 600)
            }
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
            audit={remoteAudit.length > 0 ? remoteAudit : state.audit}
            reports={remoteReports.length > 0 ? remoteReports : state.reports}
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
      </main>

      {/* Expanded 4-column Footer (WITHOUT "Ziddiyatlar hisoboti") */}
      <footer className="border-t border-white/10 bg-[#070B14]/92 py-12 mt-14 no-print">
        <div className="max-w-[1240px] mx-auto px-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <TsLogo size={38} />
                <div>
                  <div className="text-slate-100 font-extrabold tracking-[0.12em]">QALQON</div>
                  <div className="text-[11px] text-[#E8C56E]">{t.brandSub}</div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{t.footerDesc}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#E8C56E] mb-3">
                {t.footerColPlatform}
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="hover:text-slate-100 cursor-pointer">
                    {t.navHome}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('topics')} className="hover:text-slate-100 cursor-pointer">
                    {t.navTopics}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('tickets')} className="hover:text-slate-100 cursor-pointer">
                    {t.navTickets}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('encyclopedia')} className="hover:text-slate-100 cursor-pointer">
                    {t.navEnc}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('study')} className="hover:text-slate-100 cursor-pointer">
                    {t.navStudy}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#E8C56E] mb-3">
                {t.footerColSections}
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                {SECTION_ORDER.map((sec) => (
                  <li key={sec}>
                    <button
                      type="button"
                      onClick={() => handlePracticeSection(sec)}
                      className="hover:text-slate-100 cursor-pointer"
                    >
                      {t.sections[sec]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#E8C56E] mb-3">
                {t.footerColSupport}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">{t.footerOwnerOnly}</p>
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="font-mono-num text-xs font-semibold text-[#E8C56E] hover:underline"
              >
                {OWNER_EMAIL}
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              <span className="text-[#E8C56E] font-semibold">QALQON</span> · 10 000 · 100 · 24
            </div>
            <div className="font-semibold text-slate-400">{t.footerCopyright}</div>
          </div>
        </div>
      </footer>

      <Toast message={toastMsg} />
    </div>
  );
}
