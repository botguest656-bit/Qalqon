import { BookOpen, CheckCircle2, HelpCircle, Layers, Search, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { localizeText, normalizeUzSearch, type FullTranslations } from '../data/i18n';
import { ALL_TOPICS, SECTION_ORDER, SECTIONS } from '../data/seed';
import type { LangCode, Question, SectionKey, TopicMeta } from '../types/qalqon';
import { formatNumberSpaced } from '../utils/qalqonLogic';
import { Modal } from './Modal';

interface TopicsViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedQuestions: Question[];
  mistakes: string[];
  onPracticeTopic: (topicId: string) => void;
}

const QUICK_KEYWORDS = [
  'AK-74',
  'PM',
  'SVD',
  'PF-23',
  'Konstitutsiya',
  'PQ-134',
  'OQQ',
  'Jgut',
  'TM-62',
  'Azimut',
  'T-72',
  'Qasam',
  'Formula',
  'Diskriminant',
];

export function TopicsView({
  t,
  lang,
  approvedQuestions,
  mistakes,
  onPracticeTopic,
}: TopicsViewProps) {
  const [mode, setMode] = useState<'subjects' | 'questions'>('subjects');
  const [query, setQuery] = useState('');
  const [secFilter, setSecFilter] = useState<'ALL' | SectionKey>('ALL');
  const [infoTopic, setInfoTopic] = useState<TopicMeta | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const masteryMap = useMemo(() => {
    const mistakeSet = new Set(mistakes);
    const map: Record<string, { count: number; pct: number }> = {};
    for (const topic of ALL_TOPICS) {
      const list = approvedQuestions.filter((q) => q.topic === topic.id);
      const count = list.length;
      const errCount = list.filter((q) => mistakeSet.has(q.id)).length;
      const pct = count > 0 ? Math.max(0, Math.round(((count - errCount) / count) * 100)) : 0;
      map[topic.id] = { count, pct };
    }
    return map;
  }, [approvedQuestions, mistakes]);

  const filteredTopics = useMemo(() => {
    const q = normalizeUzSearch(query);
    return ALL_TOPICS.filter((topic) => {
      if (secFilter !== 'ALL' && topic.section !== secFilter) return false;
      if (!q) return true;
      return (
        normalizeUzSearch(topic.id).includes(q) ||
        normalizeUzSearch(localizeText(topic.id, lang)).includes(q) ||
        normalizeUzSearch(topic.desc).includes(q) ||
        normalizeUzSearch(topic.factSummary).includes(q) ||
        topic.keyFacts.some((f) => normalizeUzSearch(f).includes(q)) ||
        normalizeUzSearch(t.sections[topic.section]).includes(q)
      );
    });
  }, [query, secFilter, lang, t.sections]);

  const questionMatches = useMemo(() => {
    const q = normalizeUzSearch(query);
    const list: Question[] = [];
    for (const item of approvedQuestions) {
      if (secFilter !== 'ALL' && item.section !== secFilter) continue;
      if (!q) {
        list.push(item);
        continue;
      }
      if (
        normalizeUzSearch(item.text).includes(q) ||
        normalizeUzSearch(item.answer).includes(q) ||
        normalizeUzSearch(item.topic).includes(q) ||
        normalizeUzSearch(item.explanation).includes(q) ||
        normalizeUzSearch(item.source).includes(q)
      ) {
        list.push(item);
      }
    }
    return list;
  }, [approvedQuestions, query, secFilter]);

  const applyKeyword = (kw: string) => {
    if (normalizeUzSearch(query) === normalizeUzSearch(kw)) {
      setQuery('');
    } else {
      setQuery(kw);
      setMode('questions');
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      {/* Header + Search Panel */}
      <div className="qalqon-card rounded-3xl p-6 sm:p-7 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E7C46A] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A843]" />
              <span>
                {formatNumberSpaced(approvedQuestions.length)} {t.topicsQuestions} · 24 fan
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#F5F2EB]">{t.topicsTitle}</h2>
            <p className="text-sm text-[#A8B6AD] mt-1.5 max-w-[680px]">{t.topicsDesc}</p>
          </div>

          <div className="flex items-center gap-2 bg-[#07100D]/90 border border-white/10 p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setMode('subjects')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'subjects'
                  ? 'bg-[#D4A843]/22 text-[#E7C46A] border border-[#D4A843]/45'
                  : 'text-[#A8B6AD] hover:text-[#F5F2EB]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>24 fan</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('questions')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'questions'
                  ? 'bg-[#D4A843]/22 text-[#E7C46A] border border-[#D4A843]/45'
                  : 'text-[#A8B6AD] hover:text-[#F5F2EB]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {localizeText('Savollar qidiruvi', lang)} ({formatNumberSpaced(questionMatches.length)})
              </span>
            </button>
          </div>
        </div>

        {/* Instant Search Input (supports old sh/ch/o'/g' and new sh/ch/oʻ/gʻ) */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <label className="relative flex-1">
            <span className="sr-only">{t.topicsSearch}</span>
            <Search className="w-4 h-4 text-[#D4A843] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={localizeText("Kalit soʻz, qurol nomi, formula (eski va yangi yozuvda: o'q = oʻq)...", lang)}
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-white/15 bg-[#07100D]/90 text-sm text-[#F5F2EB] placeholder:text-[#6D7C74] focus:border-[#D4A843] outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={localizeText('Qidiruvni tozalash', lang)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B6AD] hover:text-[#F5F2EB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </label>
        </div>

        {/* Quick Keyword Filter Bar */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-[#A8B6AD] mr-1">
            {localizeText('Tezkor filtrlar:', lang)}
          </span>
          {QUICK_KEYWORDS.map((kw) => {
            const active = normalizeUzSearch(query) === normalizeUzSearch(kw);
            return (
              <button
                key={kw}
                type="button"
                onClick={() => applyKeyword(kw)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'border-[#D4A843] bg-[#D4A843]/22 text-[#E7C46A]'
                    : 'border-white/10 bg-[#07100D]/70 text-[#D6C7A9] hover:border-[#D4A843]/50 hover:text-[#F5F2EB]'
                }`}
              >
                #{kw}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <button
          type="button"
          onClick={() => setSecFilter('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            secFilter === 'ALL'
              ? 'bg-[#D4A843]/22 border-[#D4A843]/60 text-[#E7C46A]'
              : 'border-white/10 bg-[#0C1914]/70 text-[#A8B6AD] hover:text-[#F5F2EB]'
          }`}
        >
          {t.topicsAllFilter}
        </button>
        {SECTION_ORDER.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setSecFilter(sec)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              secFilter === sec
                ? 'bg-[#49A57D]/20 border-[#49A57D]/60 text-[#F5F2EB]'
                : 'border-white/10 bg-[#0C1914]/70 text-[#A8B6AD] hover:text-[#F5F2EB]'
            }`}
          >
            {t.sections[sec]}
          </button>
        ))}
      </div>

      {mode === 'subjects' ? (
        filteredTopics.length === 0 ? (
          <div className="glass-surface rounded-2xl p-10 text-center space-y-3">
            <p className="text-slate-400 text-sm">{t.topicsEmpty}</p>
            {questionMatches.length > 0 && (
              <button
                type="button"
                onClick={() => setMode('questions')}
                className="btn-gold-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
              >
                {localizeText('Savollar ichidan koʻrish', lang)} ({questionMatches.length})
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTopics.map((topic) => {
              const { count, pct } = masteryMap[topic.id] ?? { count: 0, pct: 0 };
              const sec = SECTIONS[topic.section];
              return (
                <div
                  key={topic.id}
                  className="glass-surface rounded-2xl p-5 flex flex-col justify-between transition-colors hover:border-sky-400/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-semibold" style={{ color: sec.color }}>
                        {t.sections[topic.section]}
                      </span>
                      <span className="font-mono-num text-slate-400">
                        {count.toLocaleString('en-US')} {t.topicsQuestions}
                      </span>
                    </div>
                    <h3 className="text-[16.5px] font-bold text-white mb-1.5">
                      {localizeText(topic.id, lang)}
                    </h3>
                    <p className="text-[13px] text-slate-400 leading-relaxed mb-4">
                      {localizeText(topic.desc, lang)}
                    </p>
                  </div>

                  <div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F43F5E] via-[#3B82F6] to-[#10B981] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-3.5">
                      <span>{t.topicsMastery}</span>
                      <span className="font-mono-num font-semibold text-emerald-300">{pct}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPracticeTopic(topic.id)}
                        className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold btn-gold-primary cursor-pointer"
                      >
                        {t.topicsStartBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInfoTopic(topic)}
                        title={t.topicsInfoBtn}
                        aria-label={`${t.topicsInfoBtn}: ${localizeText(topic.id, lang)}`}
                        className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#0C1224]/70 text-slate-200 hover:border-sky-400/55 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
            <span>
              {localizeText('Topilgan savollar:', lang)}{' '}
              <strong className="font-mono-num text-white">
                {formatNumberSpaced(questionMatches.length)}
              </strong>{' '}
              {questionMatches.length > 40 ? localizeText('(dastlabki 40 tasi koʻrsatilmoqda)', lang) : ''}
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-sky-300 hover:text-white cursor-pointer"
              >
                {localizeText('Filtrni tozalash', lang)}
              </button>
            )}
          </div>

          {questionMatches.length === 0 ? (
            <div className="glass-surface rounded-2xl p-10 text-center text-slate-400 text-sm">
              {t.topicsEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {questionMatches.slice(0, 40).map((item) => {
                const sec = SECTIONS[item.section];
                const shown = Boolean(revealedIds[item.id]);
                return (
                  <article
                    key={item.id}
                    className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-3 border border-white/10 hover:border-sky-400/35 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
                        <span className="font-semibold" style={{ color: sec.color }}>
                          {localizeText(item.topic, lang)}
                        </span>
                        <span className="font-mono-num text-slate-500">{item.id}</span>
                      </div>
                      <h3 className="text-sm sm:text-[15px] font-semibold text-white leading-snug mb-3">
                        {localizeText(item.text, lang)}
                      </h3>

                      {shown ? (
                        <div className="rounded-xl p-3 border border-emerald-400/35 bg-emerald-500/[0.08] space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{localizeText(item.answer, lang)}</span>
                          </div>
                          {item.explanation && (
                            <p className="text-[11.5px] text-slate-300 leading-relaxed">
                              {localizeText(item.explanation, lang)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleReveal(item.id)}
                          className="w-full py-2 px-3 rounded-xl border border-dashed border-white/20 bg-[#060914]/55 text-xs font-semibold text-sky-300 hover:border-sky-400/60 hover:text-white transition-colors cursor-pointer"
                        >
                          {localizeText('Javobni koʻrsatish', lang)}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
                      <span className="text-slate-500 truncate">{item.source}</span>
                      <button
                        type="button"
                        onClick={() => onPracticeTopic(item.topic)}
                        className="font-semibold text-pink-300 hover:text-white whitespace-nowrap cursor-pointer"
                      >
                        {localizeText('Shu fanda mashq →', lang)}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subject Study Summary & Facts Modal */}
      <Modal
        open={infoTopic !== null}
        title={infoTopic ? localizeText(infoTopic.id, lang) : ''}
        onClose={() => setInfoTopic(null)}
      >
        {infoTopic && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold" style={{ color: SECTIONS[infoTopic.section].color }}>
                {t.sections[infoTopic.section]}
              </span>
              <button
                type="button"
                onClick={() => setInfoTopic(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-white/15 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              {localizeText(infoTopic.id, lang)}
            </h3>
            <p className="text-sm text-slate-300 mb-3 leading-relaxed">
              {localizeText(infoTopic.desc, lang)}
            </p>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              {localizeText(infoTopic.factSummary, lang)}
            </p>
            <div className="rounded-xl p-4 border border-emerald-400/35 bg-emerald-500/[0.08] mb-5">
              <strong className="block text-xs font-bold text-emerald-300 mb-2">
                {t.encFactsTitle}
              </strong>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-100">
                {infoTopic.keyFacts.map((f) => (
                  <li key={f}>{localizeText(f, lang)}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                const id = infoTopic.id;
                setInfoTopic(null);
                onPracticeTopic(id);
              }}
              className="w-full btn-gold-primary py-2.5 rounded-xl text-xs cursor-pointer"
            >
              {t.encPracticeBtn}
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}
