import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import type { LangCode, Question } from '../types/qalqon';
import { getRankFromXp } from '../utils/qalqonLogic';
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
  const [flashIdx, setFlashIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const studyTabs: { id: StudyTab; label: string }[] = [
    { id: 'flash', label: t.studyFlash },
    { id: 'bookmarks', label: `${t.studyBookmarks} (${bookmarks.length})` },
    { id: 'mistakes', label: `${t.studyMistakes} (${mistakes.length})` },
    { id: 'notes', label: `${t.studyNotes} (${Object.keys(notes).length})` },
    { id: 'achievements', label: t.studyAchievements },
  ];

  const currentCard =
    approvedQuestions.length > 0
      ? approvedQuestions[flashIdx % approvedQuestions.length]
      : null;

  const bookmarkedList = approvedQuestions.filter((q) => bookmarks.includes(q.id));
  const mistakeList = approvedQuestions.filter((q) => mistakes.includes(q.id));
  const noteEntries = Object.entries(notes);
  const rankInfo = getRankFromXp(xp);

  const emptyFlashMsg =
    lang === 'ru'
      ? 'Нет утверждённых вопросов для флеш-карт.'
      : lang === 'en'
        ? 'No approved questions available for flashcards.'
        : localizeText('Fleşkartalar uçun tasdiqlangan savollar mavjud emas.', lang);

  const emptyBookmarksMsg =
    lang === 'ru'
      ? 'Закладки пока пусты.'
      : lang === 'en'
        ? 'No bookmarked questions yet.'
        : localizeText('Hozirça saqlangan savollar yöq.', lang);

  const emptyMistakesMsg =
    lang === 'ru'
      ? 'Отлично! Тетрадь ошибок пуста.'
      : lang === 'en'
        ? 'Great job! Your mistakes log is empty.'
        : localizeText('Ajoyib! Xatolar daftaringiz böş.', lang);

  const emptyNotesMsg =
    lang === 'ru'
      ? 'Личных заметок пока нет.'
      : lang === 'en'
        ? 'No personal notes yet.'
        : localizeText('Hozirça şaxsiy eslatmalar yöq.', lang);

  const handleRate = (days: number) => {
    if (!currentCard) return;
    onRateFlash(currentCard.id, days);
    setFlipped(false);
    setFlashIdx((i) => i + 1);
  };

  const dayUnit = lang === 'ru' ? 'дн.' : lang === 'en' ? 'days' : localizeText('kun', lang);

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.studyTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[640px]">{t.studyDesc}</p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {studyTabs.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setTab(st.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                tab === st.id
                  ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
                  : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flashcards */}
      {tab === 'flash' &&
        (currentCard ? (
          <div className="max-w-[680px] mx-auto">
            <div className="text-center text-xs text-slate-400 mb-3 font-mono-num">
              {(flashIdx % approvedQuestions.length) + 1} / {approvedQuestions.length} · {t.studyFlipHint}
            </div>

            <div className="flash-stage">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                aria-label={t.studyFlipHint}
                className="w-full text-center cursor-pointer block"
              >
                <div className={`flash-card-inner min-h-[270px] ${flipped ? 'is-flipped' : ''}`}>
                  <div className="flash-face glass-surface rounded-2xl absolute inset-0 flex flex-col items-center justify-center p-8">
                    <span className="text-xs font-semibold text-[#60A5FA] mb-3">
                      {localizeText(currentCard.topic, lang)}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                      {localizeText(currentCard.text, lang)}
                    </h3>
                  </div>

                  <div className="flash-face flash-face-back glass-surface rounded-2xl absolute inset-0 flex flex-col items-center justify-center p-8 border border-[#E8C56E]/45">
                    <span className="text-xs font-semibold text-[#86EFAC] mb-2">
                      {t.examCorrect}
                    </span>
                    <div className="text-xl sm:text-2xl font-bold text-[#E8C56E] mb-3">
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
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-red-500/45 bg-red-500/15 text-red-200 hover:bg-red-500/25 cursor-pointer"
              >
                {t.studyHard}
              </button>
              <button
                type="button"
                onClick={() => handleRate(3)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
              >
                {t.studyGood}
              </button>
              <button
                type="button"
                onClick={() => handleRate(7)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#65A377]/45 bg-[#4A7C59]/22 text-emerald-200 hover:bg-[#4A7C59]/35 cursor-pointer"
              >
                {t.studyEasy}
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-center text-slate-400">
            {emptyFlashMsg}
          </div>
        ))}

      {/* Bookmarks */}
      {tab === 'bookmarks' &&
        (bookmarkedList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarkedList.map((q) => (
              <div key={q.id} className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#E8C56E]">
                    {localizeText(q.topic, lang)}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5 mb-2">
                    {localizeText(q.text, lang)}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#86EFAC]">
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
            {emptyBookmarksMsg}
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
                className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                {t.studyRetryAll} ({Math.min(50, mistakeList.length)})
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mistakeList.slice(0, 40).map((q) => (
                <div
                  key={q.id}
                  className="glass-surface rounded-2xl p-5 border border-red-500/30"
                >
                  <span className="text-xs font-semibold text-red-300">
                    {localizeText(q.topic, lang)}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5 mb-2">
                    {localizeText(q.text, lang)}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#86EFAC]">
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
          <div className="glass-surface rounded-2xl p-8 text-sm text-[#86EFAC]">
            {emptyMistakesMsg}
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
                    <p className="text-sm text-[#E8C56E] mt-2 leading-relaxed">{text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(id);
                      setNoteDraft(text);
                    }}
                    className="mt-4 w-fit px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-slate-200 hover:border-[#E8C56E]/55 cursor-pointer"
                  >
                    {t.studyEdit}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
            {emptyNotesMsg}
          </div>
        ))}

      {/* Achievements & Leaderboard */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-surface rounded-2xl p-6">
            <span className="text-xs font-semibold text-[#E8C56E]">{t.studyRankLabel}</span>
            <h3 className="text-2xl font-bold text-white mt-2">
              {localizeText(rankInfo.rank, lang)} ({t.studyLevel} {rankInfo.level})
            </h3>
            <p className="font-mono-num text-sm text-[#E8C56E] mt-1 mb-4">
              {xp} XP · {t.studyStreak}: {streak} {dayUnit}
            </p>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4A7C59] via-[#60A5FA] to-[#E8C56E] transition-all duration-500"
                style={{ width: `${rankInfo.progressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-300">
              <span className="text-[#86EFAC] font-semibold">
                ✓ {lang === 'ru' ? 'Первый тест' : lang === 'en' ? 'First test' : localizeText('Birinçi test', lang)}
              </span>
              <span className="text-[#60A5FA] font-semibold">
                ✓ {lang === 'ru' ? 'Точный прицел' : lang === 'en' ? 'Sharp aim' : localizeText('Aniq möljal', lang)}
              </span>
              <span className="text-[#E8C56E] font-semibold">
                ✓ {streak} {dayUnit}
              </span>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-4">{t.studyLeaderboard}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-[#E8C56E] text-left">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">{t.roleUser}</th>
                    <th className="py-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="font-mono-num">
                  <tr>
                    <td className="py-2.5 pr-3 text-[#E8C56E] font-bold">1</td>
                    <td className="py-2.5 pr-3 font-sans font-bold text-white">
                      {lang === 'ru' ? 'Вы' : lang === 'en' ? 'You' : localizeText('Siz', lang)}
                    </td>
                    <td className="py-2.5 text-right text-[#E8C56E] font-bold">{xp}</td>
                  </tr>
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
          className="w-full min-h-[100px] p-3 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 resize-y"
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
            className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {t.studySave}
          </button>
        </div>
      </Modal>
    </section>
  );
}
