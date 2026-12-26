import { Award, Search, Shuffle, Target, Trophy, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { localizeText, normalizeUzSearch, type FullTranslations } from '../data/i18n';
import { RANKS, SECTION_ORDER, SECTIONS } from '../data/seed';
import type { LangCode, Question, SectionKey } from '../types/qalqon';
import { shuffleArray } from '../utils/qalqonLogic';
import { Modal } from './Modal';

type StudyTab = 'flash' | 'bookmarks' | 'mistakes' | 'notes' | 'achievements';

interface StudyViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedQuestions: Question[];
  allQuestions: Question[];
  bookmarks: string[];
  mistakes: string[];
  notes: Record<string, string>;
  xp: number;
  streak: number;
  onRateFlash: (qId: string, days: number) => void;
  onRemoveBookmark: (qId: string) => void;
  onRetryMistakes: (items: Question[]) => void;
  onSaveNote: (qId: string, text: string) => void;
}

function getRankInfo(xp: number) {
  const levelSize = 250;
  const levelIdx = Math.min(RANKS.length - 1, Math.floor(xp / levelSize));
  const progressPct = Math.min(100, Math.round(((xp % levelSize) / levelSize) * 100));
  return {
    rank: RANKS[levelIdx],
    level: levelIdx + 1,
    progressPct,
    nextXp: (levelIdx + 1) * levelSize,
  };
}

export function StudyView({
  t,
  lang,
  approvedQuestions,
  allQuestions,
  bookmarks,
  mistakes,
  notes,
  xp,
  streak,
  onRateFlash,
  onRemoveBookmark,
  onRetryMistakes,
  onSaveNote,
}: StudyViewProps) {
  const [tab, setTab] = useState<StudyTab>('flash');
  const [secFilter, setSecFilter] = useState<'ALL' | SectionKey>('ALL');
  const [seedTick, setSeedTick] = useState(0);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [listQuery, setListQuery] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const deck = useMemo(() => {
    const pool =
      secFilter === 'ALL'
        ? approvedQuestions
        : approvedQuestions.filter((q) => q.section === secFilter);
    return seedTick === 0 ? pool : shuffleArray(pool);
  }, [approvedQuestions, secFilter, seedTick]);

  const currentCard = deck.length > 0 ? deck[flashIdx % deck.length] : null;
  const deckProgress = deck.length > 0 ? Math.round((((flashIdx % deck.length) + 1) / deck.length) * 100) : 0;

  const handleRate = (days: number) => {
    if (!currentCard) return;
    onRateFlash(currentCard.id, days);
    setFlipped(false);
    setFlashIdx((i) => i + 1);
  };

  // Keyboard shortcuts for flashcards: Space to flip, 1/2/3 to rate
  useEffect(() => {
    if (tab !== 'flash' || editingNoteId !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === '1' && currentCard) {
        handleRate(1);
      } else if (e.key === '2' && currentCard) {
        handleRate(3);
      } else if (e.key === '3' && currentCard) {
        handleRate(7);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const qNorm = normalizeUzSearch(listQuery);
  const bookmarkedList = approvedQuestions
    .filter((q) => bookmarks.includes(q.id))
    .filter(
      (q) =>
        !qNorm ||
        normalizeUzSearch(q.text).includes(qNorm) ||
        normalizeUzSearch(q.topic).includes(qNorm)
    );
  const mistakeList = approvedQuestions
    .filter((q) => mistakes.includes(q.id))
    .filter(
      (q) =>
        !qNorm ||
        normalizeUzSearch(q.text).includes(qNorm) ||
        normalizeUzSearch(q.topic).includes(qNorm)
    );
  const noteEntries = Object.entries(notes).filter(([id, txt]) => {
    if (!qNorm) return true;
    const q = allQuestions.find((x) => x.id === id);
    return (
      normalizeUzSearch(txt).includes(qNorm) ||
      Boolean(q && normalizeUzSearch(q.text).includes(qNorm))
    );
  });

  const rankInfo = getRankInfo(xp);

  const studyTabs: { id: StudyTab; label: string }[] = [
    { id: 'flash', label: t.studyFlash },
    { id: 'bookmarks', label: `${t.studyBookmarks} (${bookmarks.length})` },
    { id: 'mistakes', label: `${t.studyMistakes} (${mistakes.length})` },
    { id: 'notes', label: `${t.studyNotes} (${Object.keys(notes).length})` },
    { id: 'achievements', label: t.studyAchievements },
  ];

  const dayUnit = lang === 'ru' ? 'дн.' : lang === 'en' ? 'days' : 'kun';

  const badges = [
    { icon: Zap, label: localizeText('Boshlangʻich start', lang), unlocked: xp >= 100, color: 'text-sky-300 border-sky-400/35 bg-sky-500/10' },
    { icon: Target, label: localizeText('Aniq moʻljal', lang), unlocked: xp >= 250, color: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10' },
    { icon: Award, label: localizeText('3 kunlik seriya', lang), unlocked: streak >= 3, color: 'text-pink-300 border-pink-400/35 bg-pink-500/10' },
    { icon: Trophy, label: localizeText('Ofitser darajasi', lang), unlocked: xp >= 1250, color: 'text-rose-300 border-rose-400/35 bg-rose-500/10' },
  ];

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.studyTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[640px]">{t.studyDesc}</p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {studyTabs.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setTab(st.id);
                setListQuery('');
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                tab === st.id
                  ? 'bg-gradient-to-r from-[#F43F5E]/25 via-[#3B82F6]/25 to-[#10B981]/25 border-white/25 text-white'
                  : 'border-white/10 bg-[#0C1224]/60 text-slate-400 hover:text-slate-100'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flashcards */}
      {tab === 'flash' && (
        <div className="max-w-[720px] mx-auto">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setSecFilter('ALL');
                  setFlashIdx(0);
                  setFlipped(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  secFilter === 'ALL'
                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {t.encAll}
              </button>
              {SECTION_ORDER.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setSecFilter(sec);
                    setFlashIdx(0);
                    setFlipped(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    secFilter === sec
                      ? 'border-white/30 bg-white/10 text-white'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {t.sections[sec].split(' ')[0]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setSeedTick((n) => n + 1);
                setFlashIdx(0);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/15 bg-[#0C1224]/70 text-slate-200 hover:border-pink-400/55 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-pink-300" />
              <span>{t.studyShuffle}</span>
            </button>
          </div>

          {currentCard ? (
            <>
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono-num">
                  <span>{(flashIdx % deck.length) + 1} / {deck.length}</span>
                  <span>{t.studyFlipHint}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F43F5E] via-[#3B82F6] to-[#10B981] transition-all duration-300"
                    style={{ width: `${deckProgress}%` }}
                  />
                </div>
              </div>

              <div className="flash-stage">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  aria-label={t.studyFlipHint}
                  className="w-full text-center cursor-pointer block"
                >
                  <div className={`flash-card-inner min-h-[280px] ${flipped ? 'is-flipped' : ''}`}>
                    <div className="flash-face glass-surface rounded-2xl absolute inset-0 flex flex-col items-center justify-center p-8 border border-white/12">
                      <span
                        className="text-xs font-semibold mb-3"
                        style={{ color: SECTIONS[currentCard.section].color }}
                      >
                        {localizeText(currentCard.topic, lang)}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                        {localizeText(currentCard.text, lang)}
                      </h3>
                    </div>

                    <div className="flash-face flash-face-back glass-surface aurora-border rounded-2xl absolute inset-0 flex flex-col items-center justify-center p-8">
                      <span className="text-xs font-semibold text-emerald-300 mb-2">
                        {t.examCorrect}
                      </span>
                      <div className="text-xl sm:text-2xl font-bold aurora-gradient-text mb-3">
                        {localizeText(currentCard.answer, lang)}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {localizeText(currentCard.explanation, lang)}
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleRate(1)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                >
                  {t.studyHard}
                </button>
                <button
                  type="button"
                  onClick={() => handleRate(3)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-sky-400/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                >
                  {t.studyGood}
                </button>
                <button
                  type="button"
                  onClick={() => handleRate(7)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                >
                  {t.studyEasy}
                </button>
              </div>
            </>
          ) : (
            <div className="glass-surface rounded-2xl p-8 text-center text-slate-400">
              {t.encEmpty}
            </div>
          )}
        </div>
      )}

      {/* Search bar for bookmarks / mistakes / notes */}
      {(tab === 'bookmarks' || tab === 'mistakes' || tab === 'notes') && (
        <div className="mb-4 max-w-md">
          <label className="relative block">
            <span className="sr-only">{t.encSearch}</span>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={listQuery}
              onChange={(e) => setListQuery(e.target.value)}
              placeholder={t.encSearch}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500"
            />
          </label>
        </div>
      )}

      {/* Bookmarks */}
      {tab === 'bookmarks' &&
        (bookmarkedList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarkedList.map((q) => (
              <div key={q.id} className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-sky-300">
                    {localizeText(q.topic, lang)}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5 mb-2">
                    {localizeText(q.text, lang)}
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-300">
                    <strong>{t.examCorrect}:</strong> {localizeText(q.answer, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(q.id)}
                  className="mt-4 w-fit px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                >
                  {t.studyRemove}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
            {localizeText('Hozircha saqlangan savollar yoʻq.', lang)}
          </div>
        ))}

      {/* Mistakes */}
      {tab === 'mistakes' &&
        (mistakeList.length > 0 ? (
          <div>
            <div className="mb-4">
              <button
                type="button"
                onClick={() => onRetryMistakes(mistakeList.slice(0, 50))}
                className="btn-aurora-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                {t.studyRetryAll} ({Math.min(50, mistakeList.length)})
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mistakeList.slice(0, 40).map((q) => (
                <div
                  key={q.id}
                  className="glass-surface rounded-2xl p-5 border border-rose-500/30"
                >
                  <span className="text-xs font-semibold text-rose-300">
                    {localizeText(q.topic, lang)}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5 mb-2">
                    {localizeText(q.text, lang)}
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-300">
                    <strong>{t.examCorrect}:</strong> {localizeText(q.answer, lang)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {localizeText(q.explanation, lang)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-emerald-300">
            {localizeText('Ajoyib! Xatolar daftaringiz boʻsh.', lang)}
          </div>
        ))}

      {/* Notes */}
      {tab === 'notes' &&
        (noteEntries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {noteEntries.map(([id, text]) => {
              const q = allQuestions.find((x) => x.id === id);
              return (
                <div key={id} className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <strong className="text-sm font-bold text-white">
                      {q ? localizeText(q.text, lang) : id}
                    </strong>
                    <p className="text-sm text-sky-300 mt-2 leading-relaxed">{text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(id);
                      setNoteDraft(text);
                    }}
                    className="mt-4 w-fit px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 hover:border-sky-400/55 cursor-pointer"
                  >
                    {t.studyEdit}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
            {localizeText('Hozircha shaxsiy eslatmalar yoʻq.', lang)}
          </div>
        ))}

      {/* Achievements & XP Tier */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-surface aurora-border rounded-2xl p-6">
            <span className="text-xs font-semibold text-sky-300">{t.studyRankLabel}</span>
            <h3 className="text-2xl font-bold text-white mt-2">
              {localizeText(rankInfo.rank, lang)} ({t.studyLevel} {rankInfo.level})
            </h3>
            <p className="font-mono-num text-sm text-emerald-300 mt-1 mb-4">
              {xp} XP · {t.studyStreak}: {streak} {dayUnit}
            </p>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F43F5E] via-[#3B82F6] to-[#10B981] transition-all duration-500"
                style={{ width: `${rankInfo.progressPct}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {badges.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.label}
                    className={`rounded-xl p-3 border flex items-center gap-2 text-xs font-semibold ${
                      b.unlocked ? b.color : 'border-white/10 bg-white/[0.02] text-slate-500 opacity-60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-4">{t.studyLeaderboard}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-sky-300 text-left">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">{t.reqRank}</th>
                    <th className="py-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="font-mono-num">
                  {RANKS.slice(0, 5).map((r, i) => {
                    const reqXp = i * 250;
                    const reached = xp >= reqXp;
                    return (
                      <tr key={r} className="border-b border-white/[0.05] last:border-b-0">
                        <td className="py-2.5 pr-3 text-slate-400">{i + 1}</td>
                        <td className={`py-2.5 pr-3 font-sans font-semibold ${reached ? 'text-white' : 'text-slate-500'}`}>
                          {localizeText(r, lang)}
                        </td>
                        <td className={`py-2.5 text-right font-bold ${reached ? 'text-emerald-300' : 'text-slate-500'}`}>
                          {reqXp}+ XP
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Note Modal */}
      <Modal
        open={editingNoteId !== null}
        title={t.studyEdit}
        onClose={() => setEditingNoteId(null)}
      >
        <h3 className="text-lg font-bold text-white mb-3">{t.studyEdit}</h3>
        <textarea
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          className="w-full min-h-[100px] p-3 rounded-xl border border-white/15 bg-[#060914]/80 text-sm text-slate-100 resize-y"
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setEditingNoteId(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 cursor-pointer"
          >
            {t.studyCancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (editingNoteId) onSaveNote(editingNoteId, noteDraft.trim());
              setEditingNoteId(null);
            }}
            className="btn-aurora-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {t.studySave}
          </button>
        </div>
      </Modal>
    </section>
  );
}
