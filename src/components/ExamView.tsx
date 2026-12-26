import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  NotebookPen,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { OFFICIAL_WEIGHTS, PQ3215_SOURCE_URL, SECTIONS } from '../data/seed';
import type { ExamSession, LangCode, Question, SectionKey } from '../types/qalqon';
import {
  build7DayStudyPlan,
  calculateExamScore,
  calculateMilitaryBonus50,
  formatTime,
} from '../utils/qalqonLogic';
import { Modal } from './Modal';

interface ExamViewProps {
  t: FullTranslations;
  lang: LangCode;
  session: ExamSession;
  totalXp: number;
  soundEnabled: boolean;
  bookmarks: string[];
  notes: Record<string, string>;
  onToggleMode: () => void;
  onToggleSound: () => void;
  onTogglePerQTimer: () => void;
  onResetExam: () => void;
  onGoIndex: (idx: number) => void;
  onSelectAnswer: (opt: string) => void;
  onToggleFlag: (idx: number) => void;
  onToggleBookmark: (qId: string) => void;
  onSaveNote: (qId: string, text: string) => void;
  onSubmitReport: (qId: string, reason: string) => void;
  onFinishExam: () => void;
  onRetryMistakes: (wrongItems: Question[]) => void;
  onGoDashboard: () => void;
}

export function ExamView({
  t,
  lang,
  session,
  totalXp,
  soundEnabled,
  bookmarks,
  notes,
  onToggleMode,
  onToggleSound,
  onTogglePerQTimer,
  onResetExam,
  onGoIndex,
  onSelectAnswer,
  onToggleFlag,
  onToggleBookmark,
  onSaveNote,
  onSubmitReport,
  onFinishExam,
  onRetryMistakes,
  onGoDashboard,
}: ExamViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [noteModalQid, setNoteModalQid] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [reportModalQid, setReportModalQid] = useState<string | null>(null);
  const [reportDraft, setReportDraft] = useState('');
  const [reportError, setReportError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const openNote = (qId: string) => {
    setNoteModalQid(qId);
    setNoteDraft(notes[qId] ?? '');
  };

  const openReport = (qId: string) => {
    setReportModalQid(qId);
    setReportDraft('');
    setReportError(null);
  };

  if (session.finished) {
    const res = calculateExamScore(session.items, session.answers);
    const xpEarned = res.correct * 10;
    const militaryBonus = calculateMilitaryBonus50(res.rawBall);
    const wrongItems = session.items.filter((_, idx) => session.answers[idx] !== session.items[idx].answer);
    const breakdownEntries = Object.entries(res.sections) as [
      SectionKey,
      { c: number; t: number; pts: number; maxPts: number }
    ][];
    const weakTopics = Object.entries(res.topics).map(([topic, d]) => ({
      topic,
      pct: d.t > 0 ? Math.round((d.c / d.t) * 100) : 0,
    }));
    const studyPlan = build7DayStudyPlan(weakTopics);

    return (
      <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
        <div className="qalqon-card rounded-2xl max-w-[920px] mx-auto p-6 md:p-9">
          <div className="text-center mb-7">
            <span className="text-xs font-bold tracking-[0.08em] uppercase text-[#D4A843]">
              {t.examResultBadge}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-[#F5F2EB] mt-2">
              {t.examResultTitle}
            </h2>
            <div className="font-mono-num text-4xl md:text-5xl font-extrabold text-[#E7C46A] mt-3">
              {res.rawBall} / {res.maxWeightedScore} {localizeText('ball', lang)}
            </div>
            <p className="text-xs font-mono-num text-[#D6C7A9] mt-2">
              {res.correct} / {res.total} ({res.pct}%) · +{xpEarned} XP · {totalXp} XP
            </p>
            <p className="text-[11px] text-[#8E9E95] mt-1">
              {localizeText(
                `Vaznlar: Jangovar 1.2 · Maʼnaviy 1.1 · Mantiq 1.0 · Matematika 1.0 · Fizika 1.0 (maks. 110 ball). Harbiy OTM ustamasi (+50%): +${militaryBonus} ball · `,
                lang
              )}
              <a
                href={PQ3215_SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4A843] hover:underline font-mono-num"
              >
                PQ-3215
              </a>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
            {breakdownEntries.map(([sec, d]) => {
              const p = d.t > 0 ? Math.round((d.c / d.t) * 100) : 0;
              return (
                <div
                  key={sec}
                  className="rounded-xl p-3.5 border border-white/10 bg-[#07100D]/80"
                >
                  <div className="flex items-center justify-between text-xs mb-2 gap-2">
                    <span className="text-[#F5F2EB] font-medium">
                      {t.sections[sec]} (×{OFFICIAL_WEIGHTS[sec]})
                    </span>
                    <strong className="font-mono-num text-[#E7C46A]">
                      {d.pts}/{d.maxPts} · {d.c}/{d.t} ({p}%)
                    </strong>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${p}%`, backgroundColor: SECTIONS[sec].color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 7-day personalized study plan */}
          <div className="rounded-2xl border border-[#D4A843]/25 bg-[#07100D]/75 p-4 sm:p-5 mb-7">
            <h3 className="text-sm font-bold text-[#E7C46A] mb-3">
              {localizeText('7 kunlik tayyorgarlik rejasi', lang)}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {studyPlan.map((step) => (
                <div
                  key={step.day}
                  className="rounded-xl border border-white/10 bg-[#0C1914]/85 p-3 text-xs space-y-1"
                >
                  <div className="font-mono-num font-bold text-[#49A57D]">
                    {step.day}-{localizeText('kun', lang)}
                  </div>
                  <div className="font-semibold text-[#F5F2EB] line-clamp-1">
                    {localizeText(step.focus, lang)}
                  </div>
                  <div className="text-[#A8B6AD] leading-snug">
                    {localizeText(step.task, lang)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap mb-7">
            {wrongItems.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryMistakes(wrongItems)}
                className="btn-gold-primary px-5 py-2.5 rounded-xl text-sm cursor-pointer"
              >
                {t.examRetryMistakes} ({wrongItems.length})
              </button>
            )}
            <button
              type="button"
              onClick={onResetExam}
              className="btn-sand-secondary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              {t.examNewExam}
            </button>
            <button
              type="button"
              onClick={onGoDashboard}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#49A57D]/45 bg-[#0C1914] text-[#F5F2EB] hover:bg-[#49A57D]/15 cursor-pointer"
            >
              {t.examGoDashboard}
            </button>
          </div>

          {wrongItems.length > 0 ? (
            <div>
              <h3 className="text-base font-bold text-white mb-3">{t.examWrongReview}</h3>
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {wrongItems.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl p-4 border border-rose-500/35 bg-rose-500/[0.08] text-sm"
                  >
                    <div className="font-semibold text-white mb-1.5">
                      {localizeText(q.text, lang)}
                    </div>
                    <div className="text-emerald-300 text-xs sm:text-sm">
                      <strong>{localizeText(q.answer, lang)}</strong>
                    </div>
                    <div className="text-slate-300 text-xs mt-1 leading-relaxed">
                      {localizeText(q.explanation, lang)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-sm font-semibold text-emerald-300">{t.examPerfect}</p>
          )}
        </div>
      </section>
    );
  }

  const q = session.items[session.idx];
  if (!q) {
    return (
      <section className="max-w-[1240px] mx-auto px-5 py-16 text-center">
        <div className="glass-surface rounded-2xl p-10 max-w-md mx-auto">
          <button
            type="button"
            onClick={onResetExam}
            className="btn-gold-primary px-5 py-2.5 rounded-xl text-sm cursor-pointer"
          >
            {t.examNewExam}
          </button>
        </div>
      </section>
    );
  }

  const chosen = session.answers[session.idx];
  const reveal = session.instant && Boolean(chosen);
  const isBookmarked = bookmarks.includes(q.id);
  const isFlagged = Boolean(session.flagged[session.idx]);
  const secMeta = SECTIONS[q.section];
  const answeredCount = Object.keys(session.answers).length;
  const optionLetters = ['A', 'B', 'C', 'D'];

  const perQLimit = session.perQuestionLimit || 45;
  const perQRemaining = Math.max(0, Math.min(perQLimit, session.perQuestionRemaining ?? perQLimit));
  const perQPct = Math.round((perQRemaining / perQLimit) * 100);
  const isUrgent = perQRemaining <= 10;

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-8 sm:py-10 pb-16 animate-fade-up">
      {!isOnline && (
        <div className="qalqon-warning rounded-xl px-4 py-2.5 mb-4 flex items-center gap-2 text-xs font-semibold">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            {localizeText(
              'Oflayn rejim: javoblaringiz qurilmada avtomatik saqlanmoqda.',
              lang
            )}
          </span>
        </div>
      )}

      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#F5F2EB]">
            {localizeText(session.title, lang)}
          </h2>
          <p className="text-xs text-[#A8B6AD] mt-1">
            {localizeText(q.topic, lang)} · {q.source}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? t.examSoundOn : t.examSoundOff}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              soundEnabled
                ? 'border-[#49A57D]/45 bg-[#49A57D]/12 text-[#A7E0C4]'
                : 'border-[#D6C7A9]/15 bg-[#0C1914]/80 text-[#D6C7A9]/65'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? t.examSoundOn : t.examSoundOff}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePerQTimer}
            aria-pressed={Boolean(session.usePerQuestionTimer)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              session.usePerQuestionTimer
                ? 'border-[#D4A843]/55 bg-[#D4A843]/15 text-[#E7C46A]'
                : 'border-[#D6C7A9]/15 bg-[#0C1914]/80 text-[#D6C7A9]/75 hover:border-[#D4A843]/45'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {t.examPerQTimer}: {session.usePerQuestionTimer ? `${perQLimit}s` : localizeText("O'chiq", lang)}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMode}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#D6C7A9]/20 bg-[#0C1914]/80 text-[#F5F2EB] hover:border-[#D4A843]/55 cursor-pointer whitespace-nowrap"
          >
            {session.instant ? t.examModeInstant : t.examModeReal}
          </button>

          <button
            type="button"
            onClick={onResetExam}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#D6C7A9]/20 bg-[#0C1914]/80 text-[#F5F2EB] hover:border-[#D4A843]/55 cursor-pointer whitespace-nowrap"
          >
            {t.examNewExam}
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_296px] gap-5 items-start">
        <div className="glass-surface rounded-2xl p-5 md:p-7 overflow-hidden">
          {/* Opt-in per-question countdown progress bar */}
          {Boolean(session.usePerQuestionTimer) && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
                  <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-rose-400' : 'text-[#D4A843]'}`} />
                  <span>{t.examPerQTimer}</span>
                </span>
                <span
                  className={`font-mono-num text-sm font-bold px-2 py-0.5 rounded-md ${
                    isUrgent
                      ? 'text-rose-200 bg-rose-500/20 border border-rose-500/50 animate-timer-urgent'
                      : 'text-[#E7C46A] bg-[#D4A843]/12 border border-[#D4A843]/25'
                  }`}
                >
                  {perQRemaining}s / {perQLimit}s
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isUrgent
                      ? 'bg-gradient-to-r from-[#C85A53] to-[#E07A5F]'
                      : 'bg-gradient-to-r from-[#2F7D5B] via-[#49A57D] to-[#D4A843]'
                  }`}
                  style={{ width: `${perQPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Card top bar (NO voice read-aloud, NO mic) */}
          <div className="flex items-center justify-between gap-3 flex-wrap pb-4 mb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold" style={{ color: secMeta.color }}>
                {t.sections[q.section]}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">
                {t.examQuestionLabel} {session.idx + 1} / {session.items.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`font-mono-num text-sm font-bold mr-1.5 ${
                  session.remaining < 120 ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {formatTime(session.remaining)}
              </span>

              <button
                type="button"
                onClick={() => onToggleFlag(session.idx)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  isFlagged
                    ? 'bg-[#D4A843]/20 border-[#D4A843]/55 text-[#E7C46A]'
                    : 'border-[#D6C7A9]/15 bg-[#0C1914]/75 text-[#D6C7A9] hover:text-[#F5F2EB]'
                }`}
                title={isFlagged ? t.examFlagged : t.examFlag}
              >
                <Flag className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(q.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  isBookmarked
                    ? 'bg-[#49A57D]/20 border-[#49A57D]/55 text-[#A7E0C4]'
                    : 'border-[#D6C7A9]/15 bg-[#0C1914]/75 text-[#D6C7A9] hover:text-[#F5F2EB]'
                }`}
                title={isBookmarked ? t.examBookmarked : t.examBookmark}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => openNote(q.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#D6C7A9]/15 bg-[#0C1914]/75 text-[#D6C7A9] hover:text-[#F5F2EB] cursor-pointer"
                title={t.examNote}
              >
                <NotebookPen className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <h3 className="text-lg md:text-xl font-bold text-white leading-snug mb-5">
            {localizeText(q.text, lang)}
          </h3>

          {/* Options */}
          <div className="space-y-2.5">
            {q.options.map((opt, oi) => {
              const isSelected = chosen === opt;
              const isCorrect = opt === q.answer;
              let stateClass =
                'border-[#D6C7A9]/15 bg-[#0C1914]/75 hover:border-[#D4A843]/55 hover:bg-[#D4A843]/10 text-[#F5F2EB]';

              if (reveal && isCorrect) {
                stateClass =
                  'border-emerald-400 bg-emerald-500/15 text-emerald-50 animate-pulse-green';
              } else if (reveal && isSelected && !isCorrect) {
                stateClass =
                  'border-rose-500 bg-rose-500/15 text-rose-50 animate-shake';
              } else if (isSelected) {
                stateClass = 'border-[#D4A843] bg-[#D4A843]/20 text-[#F5F2EB]';
              }

              return (
                <button
                  key={`${q.id}-${opt}-${oi}`}
                  type="button"
                  disabled={reveal}
                  onClick={() => onSelectAnswer(opt)}
                  className={`w-full flex items-center justify-between gap-3 text-left px-4 py-3.5 rounded-xl border text-sm transition-colors ${
                    reveal ? 'cursor-default' : 'cursor-pointer'
                  } ${stateClass}`}
                >
                  <span className="leading-snug flex items-center gap-3">
                    <span className="font-mono-num text-xs font-bold text-[#E7C46A] w-5 shrink-0">
                      {optionLetters[oi]}.
                    </span>
                    <span>{localizeText(opt, lang)}</span>
                  </span>
                  {reveal && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 shrink-0">
                      <Check className="w-4 h-4" /> {t.examCorrect}
                    </span>
                  )}
                  {reveal && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-300 shrink-0">
                      <X className="w-4 h-4" /> {t.examWrong}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {reveal && (
            <div className="mt-5 p-4 rounded-xl border border-[#49A57D]/35 bg-[#07100D]/85 text-sm">
              <div className="text-xs font-bold text-emerald-300 mb-1">
                {t.examExplanation} · {q.source}
              </div>
              <p className="text-slate-200 leading-relaxed">
                {localizeText(q.explanation, lang)}
              </p>
            </div>
          )}

          {/* Footer controls */}
          <div className="flex items-center justify-between gap-3 flex-wrap mt-6 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              disabled={session.idx === 0}
              onClick={() => onGoIndex(session.idx - 1)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#D6C7A9]/20 bg-[#0C1914]/80 text-[#F5F2EB] hover:border-[#D4A843]/55 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> {t.examPrev}
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => openReport(q.id)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 bg-rose-500/12 text-rose-200 hover:bg-rose-500/22 cursor-pointer"
              >
                {t.examReportError}
              </button>

              {session.idx < session.items.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onGoIndex(session.idx + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F7D5B] to-[#49A57D] text-[#F5F2EB] border border-[#49A57D]/45 hover:brightness-110 cursor-pointer"
                >
                  {t.examNext} <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
                >
                  {t.examFinish}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Map Sidebar */}
        <aside className="glass-surface rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-300 mb-3">
            {t.examMapTitle} ({answeredCount}/{session.items.length})
          </div>
          <div className="grid grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
            {session.items.map((item, i) => {
              let dotClass =
                'bg-[#0C1914]/80 border-[#D6C7A9]/15 text-[#D6C7A9]/75 hover:text-[#F5F2EB]';
              if (i === session.idx) {
                dotClass =
                  'bg-[#D4A843]/25 border-[#D4A843] text-[#E7C46A] ring-1 ring-[#D4A843]';
              } else if (session.flagged[i]) {
                dotClass = 'bg-[#C85A53]/25 border-[#C85A53]/65 text-rose-100';
              } else if (session.instant && session.answers[i]) {
                dotClass =
                  session.answers[i] === item.answer
                    ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-100'
                    : 'bg-rose-500/25 border-rose-400/60 text-rose-100';
              } else if (session.answers[i]) {
                dotClass = 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100';
              }

              return (
                <button
                  key={`${item.id}-${i}`}
                  type="button"
                  aria-label={`${i + 1}`}
                  onClick={() => onGoIndex(i)}
                  className={`h-8 rounded-lg border font-mono-num text-[11px] font-bold transition-colors cursor-pointer ${dotClass}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-full mt-4 btn-gold-primary py-2.5 rounded-xl text-xs cursor-pointer"
          >
            {t.examFinishAndResult}
          </button>
        </aside>
      </div>

      {/* Confirm Finish Modal */}
      <Modal open={confirmOpen} title={t.examFinish} onClose={() => setConfirmOpen(false)}>
        <h3 className="text-lg font-bold text-[#F5F2EB] mb-2">{t.examFinishConfirm}</h3>
        <p className="text-sm text-[#D6C7A9] font-mono-num">
          {answeredCount} / {session.items.length}
        </p>
        {session.items.length - answeredCount > 0 && (
          <div className="qalqon-warning rounded-xl px-3.5 py-2.5 mt-3 text-xs font-medium">
            {localizeText(
              `Diqqat: ${session.items.length - answeredCount} ta savol javobsiz qoldi.`,
              lang
            )}
          </div>
        )}
        <div className="flex justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 text-[#D6C7A9] cursor-pointer"
          >
            {t.studyCancel}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmOpen(false);
              onFinishExam();
            }}
            className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {t.examFinish}
          </button>
        </div>
      </Modal>

      {/* Personal Note Modal */}
      <Modal open={noteModalQid !== null} title={t.examNote} onClose={() => setNoteModalQid(null)}>
        <h3 className="text-lg font-bold text-white mb-3">{t.examNote}</h3>
        <textarea
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          className="w-full min-h-[100px] p-3 rounded-xl border border-[#D6C7A9]/20 bg-[#07100D]/85 text-sm text-[#F5F2EB] resize-y"
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setNoteModalQid(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 cursor-pointer"
          >
            {t.studyCancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (noteModalQid) onSaveNote(noteModalQid, noteDraft.trim());
              setNoteModalQid(null);
            }}
            className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {t.studySave}
          </button>
        </div>
      </Modal>

      {/* Report Error Modal */}
      <Modal open={reportModalQid !== null} title={t.examReportError} onClose={() => setReportModalQid(null)}>
        <h3 className="text-lg font-bold text-white mb-3">{t.examReportError}</h3>
        <textarea
          value={reportDraft}
          onChange={(e) => {
            setReportDraft(e.target.value);
            if (reportError) setReportError(null);
          }}
          className="w-full min-h-[100px] p-3 rounded-xl border border-[#D6C7A9]/20 bg-[#07100D]/85 text-sm text-[#F5F2EB] resize-y"
        />
        {reportError && <p className="text-xs text-rose-400 mt-1.5">{reportError}</p>}
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setReportModalQid(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 cursor-pointer"
          >
            {t.studyCancel}
          </button>
          <button
            type="button"
            onClick={() => {
              const trimmed = reportDraft.trim();
              if (!trimmed) {
                setReportError('Iltimos, sababni kiriting.');
                return;
              }
              if (reportModalQid) onSubmitReport(reportModalQid, trimmed);
              setReportModalQid(null);
            }}
            className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {t.reqSubmit}
          </button>
        </div>
      </Modal>
    </section>
  );
}
