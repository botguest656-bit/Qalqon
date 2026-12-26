import { CheckCircle2, ChevronDown, Layers, Shield, SlidersHorizontal } from 'lucide-react';
import { useId, useState } from 'react';
import { localizeText } from '../data/i18n';
import type { EncyclopediaEntry, LangCode } from '../types/qalqon';

interface TacticalSpecCardProps {
  entry: EncyclopediaEntry;
  lang: LangCode;
  defaultExpanded?: boolean;
}

export function TacticalSpecCard({
  entry,
  lang,
  defaultExpanded = false,
}: TacticalSpecCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const panelId = useId();

  const partsCount = entry.parts?.length ?? 0;
  const previewSpecs = entry.ttx.slice(0, 2);

  return (
    <div
      className="rounded-2xl border border-[#D4A843]/28 bg-[#091511]/90 overflow-hidden transition-colors"
      data-testid="tactical-spec-card"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#0E2019]/80 transition-colors cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#D4A843]/14 border border-[#D4A843]/35 text-[#E7C46A] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#F5F2EB] leading-snug">
              {localizeText('Taktik-texnik tafsilotlar', lang)}
            </div>
            <div className="text-[11px] font-mono-num text-[#D6C7A9]/75 mt-0.5">
              {entry.ttx.length} {localizeText('koʻrsatkich', lang)}
              {partsCount > 0 ? ` · ${partsCount} ${localizeText('qism', lang)}` : ''}
              {entry.facts.length > 0 ? ` · ${entry.facts.length} ${localizeText('fakt', lang)}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-[11px] font-semibold text-[#E7C46A]">
            {expanded ? localizeText('Yigʻish', lang) : localizeText('Batafsil ochish', lang)}
          </span>
          <span
            className={`w-7 h-7 rounded-lg border border-[#D6C7A9]/20 bg-[#07100D]/75 text-[#F5F2EB] flex items-center justify-center transition-transform duration-200 ${
              expanded ? 'rotate-180 border-[#D4A843]/45 text-[#E7C46A]' : ''
            }`}
            aria-hidden="true"
          >
            <ChevronDown className="w-4 h-4" />
          </span>
        </div>
      </button>

      {/* Compact preview strip visible when collapsed */}
      {!expanded && previewSpecs.length > 0 && (
        <div className="px-4 pb-3.5 pt-0.5 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-[#D6C7A9]/10">
          {previewSpecs.map(([k, v]) => (
            <div
              key={k}
              className="rounded-xl px-3 py-2 bg-[#07100D]/75 border border-[#D6C7A9]/12 min-w-0"
            >
              <div className="text-[10.5px] text-[#D6C7A9]/65 truncate">
                {localizeText(k, lang)}
              </div>
              <div className="text-xs font-mono-num font-semibold text-[#F5F2EB] mt-0.5 truncate">
                {localizeText(v, lang)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Smooth expandable breakdown body */}
      <div
        id={panelId}
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          expanded ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 pt-3 border-t border-[#D6C7A9]/12 space-y-4">
            {/* Full TTX key/value grid */}
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#D4A843] mb-2.5">
                <Shield className="w-3.5 h-3.5" />
                <span>{localizeText('Asosiy taktik-texnik koʻrsatkichlar (TTX)', lang)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {entry.ttx.map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-xl px-3 py-2.5 bg-[#07100D]/80 border border-[#D6C7A9]/14 flex flex-col justify-between gap-0.5"
                  >
                    <span className="text-[11px] text-[#D6C7A9]/72 leading-snug">
                      {localizeText(k, lang)}
                    </span>
                    <span className="text-xs sm:text-[13px] font-mono-num font-semibold text-[#F5F2EB] leading-snug">
                      {localizeText(v, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Structural components */}
            {entry.parts && entry.parts.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#E7C46A] mb-2.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{localizeText('Tuzilishi va asosiy qismlar', lang)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {entry.parts.map((part, index) => (
                    <div
                      key={part}
                      className="rounded-xl px-3 py-2 border border-[#D4A843]/22 bg-[#D4A843]/[0.06] flex items-start gap-2 text-xs text-[#F5F2EB]"
                    >
                      <span className="w-5 h-5 rounded-md bg-[#D4A843]/22 text-[#E7C46A] font-mono-num font-bold text-[10.5px] flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span className="leading-snug">{localizeText(part, lang)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tactical facts */}
            {entry.facts.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#49A57D] mb-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{localizeText('Muhim taktik faktlar va qoidalar', lang)}</span>
                </div>
                <div className="space-y-2">
                  {entry.facts.map((fact) => (
                    <div
                      key={fact}
                      className="rounded-xl px-3 py-2.5 border border-[#49A57D]/28 bg-[#49A57D]/[0.07] flex items-start gap-2 text-xs text-[#F5F2EB]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#49A57D] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{localizeText(fact, lang)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Source footer */}
            <div className="pt-2.5 border-t border-[#D6C7A9]/10 text-[11px] text-[#A8B6AD] flex items-center justify-between gap-2 flex-wrap">
              <span>
                {localizeText('Manba:', lang)}{' '}
                <span className="text-[#D6C7A9]">{localizeText(entry.source, lang)}</span>
              </span>
              <span className="font-mono-num text-[#8E9E95]">{localizeText(entry.cat, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
