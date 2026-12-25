import { Printer, Search } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { BLUEPRINTS, SECTION_ORDER, SECTIONS } from '../data/seed';
import type { LangCode, Question, TicketSplitMode } from '../types/qalqon';
import { buildNumberedTicket100, getSplitDurationMinutes } from '../utils/qalqonLogic';

interface TicketsViewProps {
  t: FullTranslations;
  lang: LangCode;
  questions: Question[];
  approvedCount: number;
  onLaunchNumberedTicket: (ticketNum: number, splitMode: TicketSplitMode, part: number) => void;
}

const RANGES: [number, number][] = [
  [1, 20],
  [21, 40],
  [41, 60],
  [61, 80],
  [81, 100],
];

export function TicketsView({
  t,
  lang,
  questions,
  approvedCount,
  onLaunchNumberedTicket,
}: TicketsViewProps) {
  const [splitMode, setSplitMode] = useState<TicketSplitMode>('full100');
  const [rangeIdx, setRangeIdx] = useState(0);
  const [searchNum, setSearchNum] = useState('');
  const [printable, setPrintable] = useState<{
    num: number;
    splitMode: TicketSplitMode;
    part: number;
    items: Question[];
  } | null>(null);

  const bp = BLUEPRINTS.Q100;
  const mins = getSplitDurationMinutes(splitMode);

  const ticketNumbers = (() => {
    const trimmed = searchNum.trim();
    if (trimmed) {
      const target = Number(trimmed);
      if (Number.isInteger(target) && target >= 1 && target <= 100) {
        return [target];
      }
      return Array.from({ length: 100 }, (_, i) => i + 1).filter((n) =>
        String(n).includes(trimmed)
      );
    }
    const [start, end] = RANGES[rangeIdx];
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  })();

  const handlePrintPreview = (num: number, part = 1) => {
    const items = buildNumberedTicket100(questions, num, splitMode, part);
    setPrintable({ num, splitMode, part, items });
    window.setTimeout(() => {
      document.getElementById('printable-ticket-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 no-print">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.ticketsTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[700px]">{t.ticketsDesc}</p>
        </div>

        {/* Split Mode Selector */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0F1B2D]/75 border border-white/10 shrink-0 flex-wrap">
          {(
            [
              { id: 'full100', label: t.ticketsSplit100 },
              { id: 'split50', label: t.ticketsSplit50 },
              { id: 'split25', label: t.ticketsSplit25 },
            ] as { id: TicketSplitMode; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSplitMode(f.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                splitMode === f.id
                  ? 'bg-[#D4A843]/22 text-[#E8C56E]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Blueprint Allocation */}
      <div className="glass-surface rounded-2xl p-5 mb-6 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <strong className="text-base text-white">{t.ticketsBlueprintTitle}</strong>
          <span className="text-xs font-semibold text-[#86EFAC] font-mono-num">
            {approvedCount.toLocaleString('en-US')} {t.ticketsBaseLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SECTION_ORDER.map((sec) => (
            <div
              key={sec}
              className="rounded-xl p-3 border"
              style={{
                borderColor: `${SECTIONS[sec].color}44`,
                backgroundColor: `${SECTIONS[sec].color}12`,
              }}
            >
              <div className="text-xs font-semibold truncate" style={{ color: SECTIONS[sec].color }}>
                {t.sections[sec]}
              </div>
              <div className="font-mono-num text-xl font-bold text-white mt-1">
                {bp[sec]} ta
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Range Pagination & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 no-print">
        <div className="flex items-center gap-1.5 flex-wrap">
          {RANGES.map(([s, e], i) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSearchNum('');
                setRangeIdx(i);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-num font-semibold border cursor-pointer transition-colors ${
                !searchNum && rangeIdx === i
                  ? 'bg-[#D4A843]/20 border-[#E8C56E]/45 text-[#E8C56E]'
                  : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
              }`}
            >
              {s}–{e}
            </button>
          ))}
        </div>

        <label className="relative w-full sm:w-52">
          <span className="sr-only">{t.ticketsSearch}</span>
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchNum}
            onChange={(e) => setSearchNum(e.target.value)}
            placeholder={t.ticketsSearch}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-xs text-slate-100 placeholder:text-slate-500"
          />
        </label>
      </div>

      {/* Ticket Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {ticketNumbers.map((num) => (
          <div key={num} className="glass-surface rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#E8C56E]">Bilet №{num}</span>
                <span className="font-mono-num text-slate-400">
                  100 Q · {mins} min
                </span>
              </div>
              <p className="text-[12px] text-slate-400 mb-4 leading-relaxed">
                40 {t.sections.COMBAT.split(' ')[0]} · 20 {t.sections.SPIRITUAL.split(' ')[0]} · 20 {t.sections.LOGIC.split(' ')[0]} · 10 M · 10 F
              </p>
            </div>

            {splitMode === 'full100' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLaunchNumberedTicket(num, 'full100', 1)}
                  className="flex-1 btn-gold-primary py-2 rounded-lg text-xs cursor-pointer"
                >
                  {t.ticketsStartFull}
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintPreview(num, 1)}
                  aria-label={t.ticketsPrint}
                  title={t.ticketsPrint}
                  className="px-2.5 py-2 rounded-lg border border-white/15 bg-[#0F1B2D]/60 text-slate-200 hover:border-[#E8C56E]/55 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {splitMode === 'split50' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onLaunchNumberedTicket(num, 'split50', 1)}
                  className="btn-gold-primary py-2 rounded-lg text-xs cursor-pointer"
                >
                  {t.ticketsPart} 1 (1–50)
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchNumberedTicket(num, 'split50', 2)}
                  className="py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/70 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
                >
                  {t.ticketsPart} 2 (51–100)
                </button>
              </div>
            )}

            {splitMode === 'split25' && (
              <div className="grid grid-cols-2 gap-1.5">
                {[1, 2, 3, 4].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onLaunchNumberedTicket(num, 'split25', p)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      p === 1
                        ? 'btn-gold-primary'
                        : 'border border-white/15 bg-[#0F1B2D]/70 text-slate-200 hover:border-[#E8C56E]/55'
                    }`}
                  >
                    {t.ticketsPart} {p} ({(p - 1) * 25 + 1}–{p * 25})
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Printable Preview */}
      {printable && (
        <div
          id="printable-ticket-section"
          className="glass-surface print-card rounded-2xl p-6 mt-6"
        >
          <div className="flex items-center justify-between gap-4 flex-wrap pb-4 mb-5 border-b border-white/10">
            <div>
              <h3 className="text-lg font-bold">
                QALQON (TS) — Bilet №{printable.num} ({printable.items.length})
              </h3>
              <p className="text-xs text-slate-400 mt-1">{t.ticketsPrintReady}</p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                {t.ticketsPrintBtn}
              </button>
              <button
                type="button"
                onClick={() => setPrintable(null)}
                className="px-3 py-2 rounded-lg text-xs font-semibold border border-white/15 text-slate-300 hover:text-white cursor-pointer"
              >
                {t.ticketsClose}
              </button>
            </div>
          </div>

          <ol className="list-decimal pl-5 space-y-2.5 text-sm">
            {printable.items.map((q, idx) => (
              <li key={`${q.id}-${idx}`} className="leading-relaxed">
                <strong className="font-semibold">[{t.sections[q.section]}]</strong>{' '}
                {localizeText(q.text, lang)}
                <div className="text-[#86EFAC] print-answer text-xs mt-0.5 font-medium">
                  {localizeText(q.answer, lang)}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
