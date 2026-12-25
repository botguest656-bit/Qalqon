import { BookOpen, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { ALL_TOPICS, SECTION_ORDER, SECTIONS } from '../data/seed';
import type { LangCode, Question, SectionKey, TopicMeta } from '../types/qalqon';
import { computeTopicMastery } from '../utils/qalqonLogic';
import { Modal } from './Modal';

interface TopicsViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedQuestions: Question[];
  mistakes: string[];
  onPracticeTopic: (topicId: string) => void;
}

export function TopicsView({
  t,
  lang,
  approvedQuestions,
  mistakes,
  onPracticeTopic,
}: TopicsViewProps) {
  const [query, setQuery] = useState('');
  const [secFilter, setSecFilter] = useState<'ALL' | SectionKey>('ALL');
  const [infoTopic, setInfoTopic] = useState<TopicMeta | null>(null);

  const masteryMap = useMemo(() => {
    const map: Record<string, { count: number; pct: number }> = {};
    for (const topic of ALL_TOPICS) {
      map[topic.id] = computeTopicMastery(approvedQuestions, mistakes, topic.id);
    }
    return map;
  }, [approvedQuestions, mistakes]);

  const filtered = ALL_TOPICS.filter((topic) => {
    if (secFilter !== 'ALL' && topic.section !== secFilter) return false;
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      topic.id.toLowerCase().includes(q) ||
      localizeText(topic.id, lang).toLowerCase().includes(q) ||
      topic.desc.toLowerCase().includes(q) ||
      t.sections[topic.section].toLowerCase().includes(q)
    );
  });

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.topicsTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[680px]">{t.topicsDesc}</p>
        </div>

        <label className="relative w-full md:w-72">
          <span className="sr-only">{t.topicsSearch}</span>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.topicsSearch}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#E8C56E] transition-colors"
          />
        </label>
      </div>

      {/* Section Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <button
          type="button"
          onClick={() => setSecFilter('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            secFilter === 'ALL'
              ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
              : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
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
                ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
                : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.sections[sec]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-slate-400 text-sm">
          {t.topicsEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((topic) => {
            const { count, pct } = masteryMap[topic.id] ?? { count: 0, pct: 0 };
            const sec = SECTIONS[topic.section];
            return (
              <div
                key={topic.id}
                className="glass-surface rounded-2xl p-5 flex flex-col justify-between transition-colors hover:border-[#60A5FA]/35"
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
                      className="h-full rounded-full bg-gradient-to-r from-[#4A7C59] via-[#60A5FA] to-[#E8C56E] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3.5">
                    <span>{t.topicsMastery}</span>
                    <span className="font-mono-num font-semibold text-[#E8C56E]">{pct}%</span>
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
                      aria-label={t.topicsInfoBtn}
                      className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-200 hover:border-[#E8C56E]/55 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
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
            <div className="rounded-xl p-4 border border-[#E8C56E]/35 bg-[#D4A843]/[0.08] mb-5">
              <strong className="block text-xs font-bold text-[#E8C56E] mb-2">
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
