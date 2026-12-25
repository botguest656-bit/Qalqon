import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Mic,
  MicOff,
  NotebookPen,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { SECTIONS } from '../data/seed';
import type { ExamSession, LangCode, Question, SectionKey } from '../types/qalqon';
import { computeExamResults, formatTime, matchVoiceAnswer } from '../utils/qalqonLogic';
import { Modal } from './Modal';

interface ExamViewProps {
  t: FullTranslations;
  lang: LangCode;
  session: ExamSession;
  totalXp: number;
  bookmarks: string[];
  notes: Record<string, string>;
  onToggleMode: () => void;
  onResetDemo: () => void;
  onGoIndex: (idx: number) => void;
  onSelectAnswer: (opt: string) => void;
  onToggleFlag: (idx: number) => void;
  onToggleBookmark: (qId: string) => void;
  onSaveNote: (qId: string, text: string) => void;
  onSubmitReport: (qId: string, reason: string) => void;
  onFinishExam: () => void;
  onRetryMistakes: (wrongItems: Question[]) => void;
  onGoDashboard: () => void;
  onNotify: (msg: string) => void;
}

type SpeechRecCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function ExamView({
  t,
  lang,
  session,
  totalXp,
  bookmarks,
  notes,
  onToggleMode,
  onResetDemo,
  onGoIndex,
  onSelectAnswer,
  onToggleFlag,
  onToggleBookmark,
  onSaveNote,
  onSubmitReport,
  onFinishExam,
  onRetryMistakes,
  onGoDashboard,
  onNotify,
}: ExamViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [noteModalQid, setNoteModalQid] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [reportModalQid, setReportModalQid] = useState<string | null>(null);
  const [reportDraft, setReportDraft] = useState('');
  const [reportError, setReportError] = useState<string | null>(null);

  // Voice states
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<InstanceType<SpeechRecCtor> | null>(null);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const stopListening = () => {
    try {
      recRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    setListening(false);
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, []);

  useEffect(() => {
    stopSpeaking();
    stopListening();
  }, [session.idx, session.finished]);

  const voiceLang =
    lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ';

  const handleReadAloud = (q: Question) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify(lang === 'en' ? 'Text-to-speech is not supported in this browser.' : 'Brauzeringiz ovozli öqişni qöllab-quvvatlamaydi.');
      return;
    }
    if (speaking) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const letters = ['A', 'B', 'C', 'D'];
    const spoken = `${localizeText(q.text, lang)}. ${q.options
      .map((opt, idx) => `${letters[idx]}: ${localizeText(opt, lang)}`)
      .join('. ')}`;
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = voiceLang;
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceAnswer = (q: Question) => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      onNotify(
        lang === 'ru'
          ? 'Распознавание речи не поддерживается браузером.'
          : lang === 'en'
            ? 'Speech recognition is not supported in this browser.'
            : 'Brauzer mikrofon orqali ovozli tanishni qöllab-quvvatlamaydi.'
      );
      return;
    }
    if (listening) {
      stopListening();
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = voiceLang;
      rec.interimResults = false;
      rec.maxAlternatives = 3;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const matched = matchVoiceAnswer(transcript, q.options);
        if (matched) {
          onSelectAnswer(matched);
          onNotify(`🎙 "${transcript}" → ${matched}`);
        } else {
          onNotify(`🎙 "${transcript}" — variant topilmadi (A / B / C / D ayting).`);
        }
        setListening(false);
      };
      rec.onerror = () => {
        setListening(false);
        onNotify('Mikrofon ruxsati berilmadi yoki ovoz eştilmadi.');
      };
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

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
    const res = computeExamResults(session.items, session.answers);
    const breakdownEntries = Object.entries(res.breakdown) as [
      SectionKey,
      { c: number; t: number }
    ][];

    return (
      <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
        <div className="glass-surface rounded-2xl max-w-[860px] mx-auto p-6 md:p-9">
          <div className="text-center mb-7">
            <span
              className={`text-xs font-bold tracking-[0.08em] uppercase ${
                res.passed ? 'text-[#86EFAC]' : 'text-[#FCD34D]'
              }`}
            >
              {res.passed ? t.examPassed : t.examContinue}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mt-2">
              {res.passed ? t.examPassedTitle : t.examContinueTitle}
            </h2>
            <div className="font-mono-num text-4xl md:text-5xl font-bold text-[#E8C56E] mt-3">
              {res.correct} / {res.total} ({res.pct}%)
            </div>
            <p className="text-xs text-slate-400 mt-2">
              70%+ · +{res.xpEarned} XP · {totalXp} XP
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
            {breakdownEntries.map(([sec, d]) => {
              const p = d.t > 0 ? Math.round((d.c / d.t) * 100) : 0;
              return (
                <div
                  key={sec}
                  className="rounded-xl p-3.5 border border-white/10 bg-[#070B14]/55"
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-200 font-medium">{t.sections[sec]}</span>
                    <strong className="font-mono-num text-white">
                      {d.c}/{d.t} ({p}%)
                    </strong>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4A7C59] via-[#60A5FA] to-[#E8C56E]"
                      style={{ width: `${p}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap mb-7">
            {res.wrongItems.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryMistakes(res.wrongItems)}
                className="btn-gold-primary px-5 py-2.5 rounded-xl text-sm cursor-pointer"
              >
                {t.examRetryMistakes} ({res.wrongItems.length})
              </button>
            )}
            <button
              type="button"
              onClick={onResetDemo}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
            >
              {t.examNewDemo}
            </button>
            <button
              type="button"
              onClick={onGoDashboard}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
            >
              {t.examGoDashboard}
            </button>
          </div>

          {res.wrongItems.length > 0 ? (
            <div>
              <h3 className="text-base font-bold text-white mb-3">{t.examWrongReview}</h3>
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {res.wrongItems.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl p-4 border border-red-500/35 bg-red-500/[0.08] text-sm"
                  >
                    <div className="font-semibold text-white mb-1.5">
                      {localizeText(q.text, lang)}
                    </div>
                    <div className="text-[#86EFAC] text-xs sm:text-sm">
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
            <p className="text-center text-sm font-semibold text-[#86EFAC]">{t.examPerfect}</p>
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
            onClick={onResetDemo}
            className="btn-gold-primary px-5 py-2.5 rounded-xl text-sm cursor-pointer"
          >
            {t.examNewDemo}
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

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            {localizeText(session.title, lang)}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {localizeText(q.topic, lang)} · {q.source}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleMode}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer whitespace-nowrap"
          >
            {session.instant ? t.examModeInstant : t.examModeReal}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer whitespace-nowrap"
          >
            {t.examNewDemo}
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-5 items-start">
        <div className="glass-surface rounded-2xl p-5 md:p-7">
          {/* Card top bar + Voice controls */}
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
                className={`font-mono-num text-sm font-bold mr-1 ${
                  session.remaining < 120 ? 'text-red-400' : 'text-[#E8C56E]'
                }`}
              >
                {formatTime(session.remaining)}
              </span>

              {/* Voice Read-Aloud */}
              <button
                type="button"
                onClick={() => handleReadAloud(q)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  speaking
                    ? 'bg-[#60A5FA]/20 border-[#60A5FA] text-[#93C5FD]'
                    : 'border-white/15 bg-[#0F1B2D]/50 text-slate-200 hover:text-white'
                }`}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{speaking ? t.examStopListen : t.examListen}</span>
              </button>

              {/* Voice Answer via Microphone */}
              <button
                type="button"
                disabled={reveal}
                onClick={() => handleVoiceAnswer(q)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 ${
                  listening
                    ? 'bg-red-500/25 border-red-400 text-red-200 animate-pulse'
                    : 'border-white/15 bg-[#0F1B2D]/50 text-slate-200 hover:text-white'
                }`}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{listening ? t.examListening : t.examVoiceAnswer}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFlag(session.idx)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                    : 'border-white/15 bg-[#0F1B2D]/50 text-slate-300 hover:text-white'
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
                    ? 'bg-[#D4A843]/20 border-[#E8C56E]/50 text-[#E8C56E]'
                    : 'border-white/15 bg-[#0F1B2D]/50 text-slate-300 hover:text-white'
                }`}
                title={isBookmarked ? t.examBookmarked : t.examBookmark}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => openNote(q.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/50 text-slate-300 hover:text-white cursor-pointer"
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
                'border-white/10 bg-[#0F1B2D]/55 hover:border-[#60A5FA]/55 hover:bg-[#3B82F6]/10 text-slate-100';

              if (reveal && isCorrect) {
                stateClass =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-50 animate-pulse-green';
              } else if (reveal && isSelected && !isCorrect) {
                stateClass =
                  'border-red-500 bg-red-500/15 text-red-50 animate-shake';
              } else if (isSelected) {
                stateClass = 'border-[#E8C56E] bg-[#D4A843]/16 text-white';
              }

              return (
                <button
                  key={`${q.id}-${opt}`}
                  type="button"
                  disabled={reveal}
                  onClick={() => onSelectAnswer(opt)}
                  className={`w-full flex items-center justify-between gap-3 text-left px-4 py-3.5 rounded-xl border text-sm transition-colors ${
                    reveal ? 'cursor-default' : 'cursor-pointer'
                  } ${stateClass}`}
                >
                  <span className="leading-snug flex items-center gap-3">
                    <span className="font-mono-num text-xs font-bold text-[#E8C56E] w-5 shrink-0">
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
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-300 shrink-0">
                      <X className="w-4 h-4" /> {t.examWrong}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {reveal && (
            <div className="mt-5 p-4 rounded-xl border border-[#E8C56E]/35 bg-[#070B14]/70 text-sm">
              <div className="text-xs font-bold text-[#E8C56E] mb-1">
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
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-200 hover:border-[#E8C56E]/55 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> {t.examPrev}
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => openReport(q.id)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-red-500/40 bg-red-500/12 text-red-200 hover:bg-red-500/20 cursor-pointer"
              >
                {t.examReportError}
              </button>

              {session.idx < session.items.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onGoIndex(session.idx + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white hover:brightness-110 cursor-pointer"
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
          <div className="text-xs font-bold text-slate-400 mb-3">
            {t.examMapTitle} ({answeredCount}/{session.items.length})
          </div>
          <div className="grid grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
            {session.items.map((item, i) => {
              let dotClass =
                'bg-[#0F1B2D]/70 border-white/10 text-slate-400 hover:text-white';
              if (i === session.idx) {
                dotClass =
                  'bg-[#D4A843]/22 border-[#E8C56E] text-[#E8C56E] ring-1 ring-[#E8C56E]';
              } else if (session.flagged[i]) {
                dotClass = 'bg-amber-500/25 border-amber-500/60 text-amber-200';
              } else if (session.instant && session.answers[i]) {
                dotClass =
                  session.answers[i] === item.answer
                    ? 'bg-emerald-500/25 border-emerald-500/60 text-emerald-100'
                    : 'bg-red-500/25 border-red-500/60 text-red-100';
              } else if (session.answers[i]) {
                dotClass = 'bg-[#4A7C59]/35 border-[#65A377]/60 text-emerald-100';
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
        <h3 className="text-lg font-bold text-white mb-2">{t.examFinishConfirm}</h3>
        <p className="text-sm text-slate-300">
          {answeredCount} / {session.items.length}
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 cursor-pointer"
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
          className="w-full min-h-[100px] p-3 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 resize-y"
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
          className="w-full min-h-[100px] p-3 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 resize-y"
        />
        {reportError && <p className="text-xs text-red-400 mt-1.5">{reportError}</p>}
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
