import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { ENC_ENTRIES } from '../data/seed';
import type { EncyclopediaEntry, LangCode } from '../types/qalqon';
import { BlueprintSvg } from './BlueprintSvg';
import { Modal } from './Modal';

interface EncyclopediaViewProps {
  t: FullTranslations;
  lang: LangCode;
  onPracticeTopic: (topicId: string) => void;
}

const ALL_CAT = '__ALL__';

export function EncyclopediaView({ t, lang, onPracticeTopic }: EncyclopediaViewProps) {
  const [cat, setCat] = useState<string>(ALL_CAT);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<EncyclopediaEntry | null>(null);

  const cats = Array.from(new Set(ENC_ENTRIES.map((e) => e.cat)));
  const q = query.trim().toLowerCase();
  const filtered = ENC_ENTRIES.filter((e) => {
    if (cat !== ALL_CAT && e.cat !== cat) return false;
    if (!q) return true;
    const titleLoc = localizeText(e.title, lang).toLowerCase();
    const descLoc = localizeText(e.desc, lang).toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.desc.toLowerCase().includes(q) ||
      titleLoc.includes(q) ||
      descLoc.includes(q)
    );
  });

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.encTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[660px]">{t.encDesc}</p>
        </div>

        <label className="relative w-full md:w-72">
          <span className="sr-only">{t.encSearch}</span>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.encSearch}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#E8C56E] transition-colors"
          />
        </label>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <button
          type="button"
          onClick={() => setCat(ALL_CAT)}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            cat === ALL_CAT
              ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
              : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
          }`}
        >
          {t.encAll}
        </button>
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              cat === c
                ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
                : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
            }`}
          >
            {localizeText(c, lang)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-slate-400 text-sm">
          {t.encEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((entry) => (
            <button
              key={entry.slug}
              type="button"
              onClick={() => setSelected(entry)}
              className="glass-surface rounded-2xl p-5 text-left flex flex-col justify-between transition-all hover:border-[#60A5FA]/40 hover:-translate-y-0.5 cursor-pointer"
            >
              <div>
                <div className="blueprint-grid rounded-xl p-3 mb-3.5">
                  <BlueprintSvg slug={entry.slug} />
                </div>
                <div className="text-xs font-semibold text-[#60A5FA] mb-1.5">
                  {localizeText(entry.cat, lang)}
                </div>
                <h3 className="text-[17px] font-bold text-white mb-1.5">
                  {localizeText(entry.title, lang)}
                </h3>
                <p className="text-[13px] text-slate-400 leading-relaxed mb-3">
                  {localizeText(entry.desc, lang)}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#E8C56E]">{t.encDetails}</span>
            </button>
          ))}
        </div>
      )}

      {/* Entry Detail Modal */}
      <Modal
        open={selected !== null}
        title={selected ? localizeText(selected.title, lang) : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold text-[#E8C56E]">
                {localizeText(selected.cat, lang)}
              </span>
              <button
                type="button"
                aria-label={t.ticketsClose}
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-slate-300 hover:text-white cursor-pointer"
              >
                <span>{t.ticketsClose}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2.5">
              {localizeText(selected.title, lang)}
            </h2>
            <div className="blueprint-grid rounded-xl p-2.5 mb-3">
              <BlueprintSvg slug={selected.slug} />
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mb-3 leading-relaxed">
              {localizeText(selected.desc, lang)}
            </p>

            <div className="overflow-x-auto rounded-xl border border-white/10 mb-3">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <tbody>
                  {selected.ttx.map(([k, v]) => (
                    <tr key={k} className="border-b border-white/[0.07] last:border-b-0">
                      <th className="w-[44%] text-left py-2 px-3 text-xs font-semibold text-[#E8C56E] bg-[#070B14]/55">
                        {localizeText(k, lang)}
                      </th>
                      <td className="py-2 px-3 text-slate-200 font-mono-num text-xs sm:text-[13px]">
                        {localizeText(v, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl p-3.5 border border-[#E8C56E]/35 bg-[#D4A843]/[0.08] mb-3.5">
              <strong className="block text-xs sm:text-sm text-[#E8C56E] mb-1.5">
                {t.encFactsTitle}
              </strong>
              <ul className="list-disc pl-5 space-y-0.5 text-xs sm:text-[13px] text-slate-100">
                {selected.facts.map((f) => (
                  <li key={f}>{localizeText(f, lang)}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-slate-400">
                {t.encSource}: {localizeText(selected.source, lang)}
              </span>
              <button
                type="button"
                onClick={() => {
                  const topic = selected.relatedTopic;
                  setSelected(null);
                  onPracticeTopic(topic);
                }}
                className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                {t.encPracticeBtn}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
