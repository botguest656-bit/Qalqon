import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  RotateCw,
  Search,
  Shield,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { localizeText, normalizeUzSearch, type FullTranslations } from '../data/i18n';
import { ENC_ENTRIES, LEGAL_META, MILITARY_GLOSSARY } from '../data/seed';
import type { EncyclopediaEntry, GlossaryTerm, LangCode } from '../types/qalqon';
import { Modal } from './Modal';
import { TacticalSpecCard } from './TacticalSpecCard';

const Equipment3DViewer = lazy(() => import('./Equipment3DViewer'));

interface EncyclopediaViewProps {
  t: FullTranslations;
  lang: LangCode;
  onPracticeTopic: (topicId: string) => void;
}

const ALL_CAT = '__ALL__';
const LEARNED_TERMS_KEY = 'qalqon_learned_terms_v1';

const ATLAS_KEYWORDS = [
  'AK-74',
  'SVD',
  'RGD-5',
  'TM-62',
  'T-72',
  'PF-23',
  'Azimut',
  'Jgut',
  'OQQH',
  'Konstitutsiya',
  'PQ-134',
  'Formula',
];

const GLOSSARY_KEYWORDS = [
  'AK',
  'BMP',
  'OQQ',
  'PF-23',
  'PQ-134',
  'Azimut',
  'Ballistika',
  'Jgut',
  'Mina',
  'Saf',
];

const CAT_TO_SLUG: Record<string, string> = {
  Qurollar: 'ak-family',
  Otish: 'svd-pm',
  Muhandislik: 'mines-engineering',
  Texnika: 'armored-vehicles',
  Taktika: 'armored-vehicles',
  OQQH: 'artillery-cbrn',
  Nizomlar: 'pf23-nizomlar-topo',
  Topografiya: 'pf23-nizomlar-topo',
  Saf: 'pf23-nizomlar-topo',
  Tibbiyot: 'med-comms-recon-safety',
  Aloqa: 'med-comms-recon-safety',
  Logistika: 'med-comms-recon-safety',
  'Ma’naviyat': 'history-spirituality-pq134',
};

function Render3DImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F43F5E]/20 via-[#3B82F6]/20 to-[#10B981]/20 text-slate-300 ${className}`}
      >
        <Shield className="w-8 h-8 text-sky-300 mb-1.5" />
        <span className="text-[11px] font-semibold">3D Studio Render</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover w-full h-full ${className}`}
      loading="lazy"
    />
  );
}

function loadLearnedTerms(): string[] {
  try {
    const raw = window.localStorage.getItem(LEARNED_TERMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function EncyclopediaView({ t, lang, onPracticeTopic }: EncyclopediaViewProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'glossary'>('3d');
  const [cat, setCat] = useState<string>(ALL_CAT);
  const [glossCat, setGlossCat] = useState<string>(ALL_CAT);
  const [activeLetter, setActiveLetter] = useState<string>(ALL_CAT);
  const [query, setQuery] = useState('');
  const [spotlightSlug, setSpotlightSlug] = useState<string>(ENC_ENTRIES[0].slug);
  const [selected, setSelected] = useState<EncyclopediaEntry | null>(null);
  const [modalTab, setModalTab] = useState<'overview' | 'ttx' | 'parts' | 'facts'>('overview');

  // Glossary interactive state
  const [glossView, setGlossView] = useState<'lexicon' | 'flashcards'>('lexicon');
  const [learned, setLearned] = useState<string[]>(() => loadLearnedTerms());
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [copiedTerm, setCopiedTerm] = useState<string | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardSeed, setCardSeed] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEARNED_TERMS_KEY, JSON.stringify(learned));
    } catch {
      // Ignore quota errors
    }
  }, [learned]);

  const cats = useMemo(() => Array.from(new Set(ENC_ENTRIES.map((e) => e.cat))), []);
  const glossCats = useMemo(() => Array.from(new Set(MILITARY_GLOSSARY.map((g) => g.category))), []);
  const letters = useMemo(
    () =>
      Array.from(new Set(MILITARY_GLOSSARY.map((g) => g.term.charAt(0).toUpperCase()))).sort(),
    []
  );

  const q = normalizeUzSearch(query);

  const filteredEntries = useMemo(() => {
    return ENC_ENTRIES.filter((e) => {
      if (cat !== ALL_CAT && e.cat !== cat) return false;
      if (!q) return true;
      return (
        normalizeUzSearch(e.title).includes(q) ||
        normalizeUzSearch(e.desc).includes(q) ||
        normalizeUzSearch(e.cat).includes(q) ||
        normalizeUzSearch(localizeText(e.title, lang)).includes(q) ||
        normalizeUzSearch(localizeText(e.desc, lang)).includes(q) ||
        (e.subtitle ? normalizeUzSearch(e.subtitle).includes(q) : false) ||
        (e.keywords ? e.keywords.some((kw) => normalizeUzSearch(kw).includes(q)) : false) ||
        e.ttx.some(([k, v]) => normalizeUzSearch(k).includes(q) || normalizeUzSearch(v).includes(q)) ||
        e.facts.some((f) => normalizeUzSearch(f).includes(q))
      );
    });
  }, [cat, q, lang]);

  const filteredGlossary = useMemo(() => {
    const learnedSet = new Set(learned);
    return MILITARY_GLOSSARY.filter((g) => {
      if (glossCat !== ALL_CAT && g.category !== glossCat) return false;
      if (activeLetter !== ALL_CAT && g.term.charAt(0).toUpperCase() !== activeLetter) return false;
      if (onlyUnlearned && learnedSet.has(g.term)) return false;
      if (!q) return true;
      return (
        normalizeUzSearch(g.term).includes(q) ||
        (g.abbr ? normalizeUzSearch(g.abbr).includes(q) : false) ||
        normalizeUzSearch(g.definition).includes(q) ||
        normalizeUzSearch(g.category).includes(q)
      );
    });
  }, [glossCat, activeLetter, onlyUnlearned, learned, q]);

  const flashDeck: GlossaryTerm[] = useMemo(() => {
    const list = [...filteredGlossary];
    if (cardSeed === 0) return list;
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(((Math.sin(cardSeed * 9301 + i * 49297) + 1) / 2) * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [filteredGlossary, cardSeed]);

  const currentCard = flashDeck[cardIdx % Math.max(1, flashDeck.length)] ?? null;
  const spotlightEntry =
    filteredEntries.find((e) => e.slug === spotlightSlug) ??
    filteredEntries[0] ??
    ENC_ENTRIES[0];

  const learnedPct = Math.round((learned.length / Math.max(1, MILITARY_GLOSSARY.length)) * 100);

  const openModal = (entry: EncyclopediaEntry, tab: 'overview' | 'ttx' | 'parts' | 'facts' = 'overview') => {
    setSelected(entry);
    setModalTab(tab);
  };

  const toggleLearned = (term: string) => {
    setLearned((prev) =>
      prev.includes(term) ? prev.filter((x) => x !== term) : [...prev, term]
    );
  };

  const handleCopyTerm = async (item: GlossaryTerm) => {
    try {
      await navigator.clipboard.writeText(`${item.term} — ${item.definition}`);
      setCopiedTerm(item.term);
      window.setTimeout(() => setCopiedTerm(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const jumpToRelatedAtlas = (item: GlossaryTerm) => {
    const targetSlug = item.relatedSlug || CAT_TO_SLUG[item.category];
    const match = ENC_ENTRIES.find((e) => e.slug === targetSlug);
    if (match) {
      setViewMode('3d');
      setCat(ALL_CAT);
      setQuery('');
      setSpotlightSlug(match.slug);
      openModal(match, 'overview');
    }
  };

  return (
    <section className="max-w-[1260px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      {/* Editorial Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase text-sky-400 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>{localizeText('Interaktiv Harbiy Atlas · 24 Fan · 10 noyob 3D render', lang)}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            {t.encTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[700px] leading-relaxed">
            {t.encDesc}
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#0C1914]/90 border border-[#D6C7A9]/15 self-start">
          <button
            type="button"
            onClick={() => {
              setViewMode('3d');
              setQuery('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#D4A843]/20 text-[#E7C46A] border border-[#D4A843]/45'
                : 'text-[#D6C7A9]/75 hover:text-[#F5F2EB]'
            }`}
          >
            <Layers className="w-4 h-4 text-[#E7C46A]" />
            <span>{t.encTab3d} ({ENC_ENTRIES.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('glossary');
              setQuery('');
              setCardIdx(0);
              setCardFlipped(false);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'glossary'
                ? 'bg-[#49A57D]/20 text-[#A7E0C4] border border-[#49A57D]/45'
                : 'text-[#D6C7A9]/75 hover:text-[#F5F2EB]'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#49A57D]" />
            <span>{t.encTabGlossary} ({MILITARY_GLOSSARY.length})</span>
          </button>
        </div>
      </div>

      {/* Unified Search & Quick Keyword Filter Panel */}
      <div className="glass-surface rounded-2xl p-4 sm:p-5 border border-white/10 mb-7 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <label className="relative flex-1">
            <span className="sr-only">{t.encSearch}</span>
            <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCardIdx(0);
              }}
              placeholder={
                viewMode === '3d'
                  ? localizeText('Kalit so‘z bo‘yicha qidirish: AK-74, PF-23, Konstitutsiya, Jgut, TM-62...', lang)
                  : localizeText('Atama, qisqartma yoki ta’rif qidirish: Azimut, OQQ, PKM, PQ-134...', lang)
              }
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#D6C7A9]/20 bg-[#07100D]/90 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#D6C7A9]/45 focus:border-[#D4A843] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </label>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-num shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {viewMode === '3d' ? filteredEntries.length : filteredGlossary.length} /{' '}
              {viewMode === '3d' ? ENC_ENTRIES.length : MILITARY_GLOSSARY.length}
            </span>
            {(query || (viewMode === '3d' ? cat !== ALL_CAT : glossCat !== ALL_CAT || activeLetter !== ALL_CAT || onlyUnlearned)) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCat(ALL_CAT);
                  setGlossCat(ALL_CAT);
                  setActiveLetter(ALL_CAT);
                  setOnlyUnlearned(false);
                }}
                className="ml-1 px-2.5 py-1 rounded-lg border border-rose-400/35 text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                {localizeText('Tozalash', lang)}
              </button>
            )}
          </div>
        </div>

        {/* Quick Keyword Filter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">
            {localizeText('Tezkor kalit so‘zlar:', lang)}
          </span>
          {(viewMode === '3d' ? ATLAS_KEYWORDS : GLOSSARY_KEYWORDS).map((kw) => {
            const active = normalizeUzSearch(query) === normalizeUzSearch(kw);
            return (
              <button
                key={kw}
                type="button"
                onClick={() => setQuery(active ? '' : kw)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4A843]/22 border-[#D4A843]/65 text-[#E7C46A]'
                    : 'border-white/10 bg-[#07100D]/70 text-[#D6C7A9] hover:border-[#D4A843]/45 hover:text-[#F5F2EB]'
                }`}
              >
                #{kw}
              </button>
            );
          })}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => (viewMode === '3d' ? setCat(ALL_CAT) : setGlossCat(ALL_CAT))}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              (viewMode === '3d' ? cat : glossCat) === ALL_CAT
                ? 'bg-[#D4A843]/20 border-[#D4A843]/55 text-[#E7C46A]'
                : 'border-[#D6C7A9]/15 bg-[#0C1914]/70 text-[#D6C7A9]/80 hover:text-[#F5F2EB]'
            }`}
          >
            {t.encAll}
          </button>
          {(viewMode === '3d' ? cats : glossCats).map((c) => {
            const active = (viewMode === '3d' ? cat : glossCat) === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  if (viewMode === '3d') setCat(c);
                  else {
                    setGlossCat(c);
                    setCardIdx(0);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#49A57D]/20 border-[#49A57D]/55 text-[#A7E0C4]'
                    : 'border-[#D6C7A9]/15 bg-[#0C1914]/70 text-[#D6C7A9]/80 hover:text-[#F5F2EB]'
                }`}
              >
                {localizeText(c, lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= 3D ATLAS MODE ================= */}
      {viewMode === '3d' && (
        filteredEntries.length === 0 ? (
          <div className="glass-surface rounded-2xl p-12 text-center text-slate-400 text-sm">
            {t.encEmpty}
          </div>
        ) : (
          <div className="space-y-7">
            {/* Editorial Featured Spotlight Showcase */}
            {spotlightEntry && (
              <article className="glass-surface border border-[#D4A843]/25 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[360px] bg-[#07100D] overflow-hidden">
                  {spotlightEntry.image && (
                    <Render3DImage
                      src={spotlightEntry.image}
                      alt={spotlightEntry.imageAlt || spotlightEntry.title}
                      className="transition-transform duration-700 hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#07100D]/90 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-[#07100D]/80 border border-[#D4A843]/30 backdrop-blur-md text-[11px] font-bold text-[#E7C46A]">
                    {localizeText(spotlightEntry.cat, lang)}
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#0C1914]/95">
                  <div>
                    <div className="text-[11px] font-mono-num font-bold tracking-wider uppercase text-[#D4A843] mb-2">
                      {localizeText('Tanlangan bo‘lim', lang)} · 0
                      {ENC_ENTRIES.findIndex((e) => e.slug === spotlightEntry.slug) + 1} / {ENC_ENTRIES.length}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#F5F2EB] leading-snug mb-1.5">
                      {localizeText(spotlightEntry.title, lang)}
                    </h3>
                    {spotlightEntry.subtitle && (
                      <p className="text-xs font-semibold text-[#49A57D] mb-3">
                        {localizeText(spotlightEntry.subtitle, lang)}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[#D6C7A9] leading-relaxed mb-5">
                      {localizeText(spotlightEntry.desc, lang)}
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 mb-5">
                      {spotlightEntry.ttx.slice(0, 4).map(([k, v]) => (
                        <div
                          key={k}
                          className="rounded-xl p-2.5 border border-[#D6C7A9]/15 bg-[#07100D]/75"
                        >
                          <div className="text-[10px] text-[#D6C7A9]/70 truncate">
                            {localizeText(k, lang)}
                          </div>
                          <div className="text-xs font-bold font-mono-num text-[#F5F2EB] mt-0.5 line-clamp-1">
                            {localizeText(v, lang)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openModal(spotlightEntry, 'overview')}
                      className="flex-1 btn-gold-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>{t.encDetails}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeTopic(spotlightEntry.relatedTopic)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold border border-[#49A57D]/45 bg-[#49A57D]/12 text-[#A7E0C4] hover:bg-[#49A57D]/22 cursor-pointer"
                    >
                      {t.encPracticeBtn}
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Editorial Atlas Grid — 10 Unique Subject-Matched 3D Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredEntries.map((entry) => {
                const idx = ENC_ENTRIES.findIndex((x) => x.slug === entry.slug) + 1;
                const isSpotlight = spotlightEntry?.slug === entry.slug;
                return (
                  <div
                    key={entry.slug}
                    className={`glass-surface rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 group border ${
                      isSpotlight
                        ? 'border-[#D4A843]/60 shadow-[0_0_24px_rgba(212,168,67,0.12)]'
                        : 'border-[#D6C7A9]/15 hover:border-[#D4A843]/45 hover:-translate-y-1'
                    }`}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSpotlightSlug(entry.slug)}
                        className="relative block aspect-[16/9] w-full overflow-hidden bg-[#07100D] cursor-pointer text-left"
                      >
                        {entry.image && (
                          <Render3DImage
                            src={entry.image}
                            alt={entry.imageAlt || entry.title}
                            className="transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#07100D] via-transparent to-transparent opacity-85" />
                        <span className="absolute top-3 left-3 font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#07100D]/80 border border-[#D4A843]/30 text-[#E7C46A]">
                          {String(idx).padStart(2, '0')}
                        </span>
                        <span className="absolute left-3.5 bottom-2.5 text-[11px] font-bold tracking-wide text-[#A7E0C4]">
                          {localizeText(entry.cat, lang)}
                        </span>
                      </button>

                      <div className="p-5 pb-3">
                        <h3 className="text-[16.5px] font-bold text-[#F5F2EB] leading-snug mb-1">
                          {localizeText(entry.title, lang)}
                        </h3>
                        {entry.subtitle && (
                          <p className="text-[11.5px] font-medium text-[#D4A843] mb-2">
                            {localizeText(entry.subtitle, lang)}
                          </p>
                        )}
                        <p className="text-xs text-[#D6C7A9]/80 leading-relaxed line-clamp-2 mb-3">
                          {localizeText(entry.desc, lang)}
                        </p>

                        {/* Compact TTX highlights */}
                        <div className="space-y-1 pt-2 border-t border-white/[0.06] text-[11.5px]">
                          {entry.ttx.slice(0, 2).map(([k, v]) => (
                            <div key={k} className="flex items-center justify-between gap-2">
                              <span className="text-[#D6C7A9]/65 truncate">{localizeText(k, lang)}</span>
                              <span className="font-mono-num font-semibold text-[#F5F2EB] truncate max-w-[52%]">
                                {localizeText(v, lang)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-white/[0.06]">
                      <span className="text-[11px] text-[#D6C7A9]/60 font-mono-num">
                        {entry.ttx.length} TTX · {entry.facts.length} fakt
                      </span>
                      <button
                        type="button"
                        onClick={() => openModal(entry, 'overview')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E7C46A] hover:brightness-125 cursor-pointer"
                      >
                        <span>{t.encDetails}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#E7C46A]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* ================= INTERACTIVE GLOSSARY MODE ================= */}
      {viewMode === 'glossary' && (
        <div className="space-y-5">
          {/* Progress + Mode Switch + Alphabetical Index */}
          <div className="glass-surface rounded-2xl p-4 sm:p-5 border border-emerald-400/25 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {localizeText('Yodlangan atamalar jarayoni', lang)}
                  </span>
                  <span className="font-mono-num font-bold text-emerald-300">
                    {learned.length} / {MILITARY_GLOSSARY.length} ({learnedPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#3B82F6] to-[#EC4899] transition-all duration-500"
                    style={{ width: `${learnedPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setOnlyUnlearned((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    onlyUnlearned
                      ? 'border-pink-400/60 bg-pink-500/20 text-pink-100'
                      : 'border-white/10 bg-[#060914]/70 text-slate-300 hover:text-white'
                  }`}
                >
                  {localizeText('Faqat yodlanmaganlar', lang)}
                </button>
                <div className="inline-flex rounded-xl border border-white/10 bg-[#060914]/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => setGlossView('lexicon')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      glossView === 'lexicon' ? 'bg-sky-500/25 text-white' : 'text-slate-400'
                    }`}
                  >
                    {localizeText('Lug‘at', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGlossView('flashcards');
                      setCardIdx(0);
                      setCardFlipped(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      glossView === 'flashcards' ? 'bg-emerald-500/25 text-white' : 'text-slate-400'
                    }`}
                  >
                    {localizeText('Kartochka mashqi', lang)}
                  </button>
                </div>
              </div>
            </div>

            {/* A-Z Alphabet Jump Bar */}
            <div className="flex items-center gap-1 flex-wrap pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  setActiveLetter(ALL_CAT);
                  setCardIdx(0);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  activeLetter === ALL_CAT
                    ? 'bg-sky-500/25 text-white border border-sky-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.encAll}
              </button>
              {letters.map((ltr) => (
                <button
                  key={ltr}
                  type="button"
                  onClick={() => {
                    setActiveLetter(ltr);
                    setCardIdx(0);
                  }}
                  className={`w-7 h-7 rounded-md text-[11px] font-mono-num font-bold cursor-pointer transition-colors ${
                    activeLetter === ltr
                      ? 'bg-gradient-to-br from-[#F43F5E]/40 to-[#3B82F6]/40 text-white border border-white/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {ltr}
                </button>
              ))}
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="glass-surface rounded-2xl p-10 text-center text-slate-400 text-sm">
              {t.encEmpty}
            </div>
          ) : glossView === 'flashcards' && currentCard ? (
            /* Interactive Flip Flashcard Trainer for Terms */
            <div className="max-w-[680px] mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num">
                <span>
                  {((cardIdx % flashDeck.length) + 1)} / {flashDeck.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCardSeed((s) => s + 1);
                    setCardIdx(0);
                    setCardFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-slate-200 hover:border-sky-400/50 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{localizeText('Aralashtirish', lang)}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((f) => !f)}
                className="w-full min-h-[260px] glass-surface aurora-border rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-4 cursor-pointer transition-transform hover:scale-[1.01]"
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-pink-300">
                  {currentCard.category}
                </span>
                {!cardFlipped ? (
                  <>
                    <div className="text-3xl sm:text-4xl font-extrabold text-white">
                      {currentCard.term}
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs text-sky-300 mt-2">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{localizeText('Ta’rifini ko‘rish uchun bosing', lang)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-bold text-emerald-300">{currentCard.term}</div>
                    <p className="text-base sm:text-lg text-slate-100 leading-relaxed max-w-[540px]">
                      {localizeText(currentCard.definition, lang)}
                    </p>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i - 1 + flashDeck.length) % flashDeck.length);
                    setCardFlipped(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#D6C7A9]/20 bg-[#0C1914]/85 text-xs font-bold text-[#F5F2EB] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#D4A843]/50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{localizeText('Oldingi', lang)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleLearned(currentCard.term)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                    learned.includes(currentCard.term)
                      ? 'bg-[#49A57D]/20 border-[#49A57D]/60 text-[#A7E0C4]'
                      : 'btn-gold-primary border-transparent'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {learned.includes(currentCard.term)
                      ? localizeText('Yodlangan ✓', lang)
                      : localizeText('Yodladim deb belgilash', lang)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % flashDeck.length);
                    setCardFlipped(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#D6C7A9]/20 bg-[#0C1914]/85 text-xs font-bold text-[#F5F2EB] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#D4A843]/50"
                >
                  <span>{localizeText('Keyingi', lang)}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Rich Lexicon Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredGlossary.map((item) => {
                const isDone = learned.includes(item.term);
                const isCopied = copiedTerm === item.term;
                return (
                  <div
                    key={`${item.term}-${item.category}`}
                    className={`glass-surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 border transition-all ${
                      isDone
                        ? 'border-emerald-400/45 bg-emerald-500/[0.04]'
                        : 'border-white/10 hover:border-sky-400/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {item.abbr && (
                            <span className="px-2 py-0.5 rounded-md bg-gradient-to-br from-[#F43F5E]/25 to-[#3B82F6]/25 border border-white/15 text-[10px] font-mono-num font-bold text-white shrink-0">
                              {item.abbr}
                            </span>
                          )}
                          <h4 className="text-sm font-bold text-white leading-snug">
                            {item.term}
                          </h4>
                        </div>
                        <span className="text-[10.5px] font-semibold text-pink-300 shrink-0">
                          {localizeText(item.category, lang)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {localizeText(item.definition, lang)}
                      </p>
                      {item.source && (
                        <p className="mt-2 text-[10.5px] text-[#D6C7A9]/70 font-mono-num">
                          {localizeText('Manba:', lang)} {item.source}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.07]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleLearned(item.term)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            isDone
                              ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/10 text-slate-400 hover:text-emerald-300 hover:border-emerald-400/40'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>{isDone ? localizeText('Yodlandi', lang) : localizeText('Yodladim', lang)}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopyTerm(item)}
                          title="Copy"
                          className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {isCopied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => jumpToRelatedAtlas(item)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-white cursor-pointer"
                      >
                        <span>3D</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Rich Tabbed Reader Modal */}
      <Modal
        open={selected !== null}
        title={selected ? localizeText(selected.title, lang) : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-bold text-emerald-300">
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

            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
              {localizeText(selected.title, lang)}
            </h2>
            {selected.subtitle && (
              <p className="text-xs font-medium text-sky-300 mb-4">
                {localizeText(selected.subtitle, lang)}
              </p>
            )}

            {/* Reader Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap border-b border-white/10 pb-3 mb-4">
              {(
                [
                  ['overview', localizeText('Umumiy & 3D', lang)],
                  ['ttx', `TTX (${selected.ttx.length})`],
                  ...(selected.parts && selected.parts.length > 0
                    ? [['parts', `${localizeText('Tuzilishi', lang)} (${selected.parts.length})`]]
                    : []),
                  ['facts', `${localizeText('Faktlar', lang)} (${selected.facts.length})`],
                ] as Array<['overview' | 'ttx' | 'parts' | 'facts', string]>
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setModalTab(tabKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    modalTab === tabKey
                      ? 'bg-[#D4A843]/20 border border-[#D4A843]/55 text-[#E7C46A]'
                      : 'text-[#D6C7A9]/75 hover:text-[#F5F2EB] border border-transparent'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {modalTab === 'overview' && (
              <div className="space-y-4">
                <Suspense
                  fallback={
                    selected.image ? (
                      <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#D4A843]/25 bg-[#07100D]">
                        <Render3DImage
                          src={selected.image}
                          alt={selected.imageAlt || selected.title}
                        />
                      </div>
                    ) : (
                      <div className="h-[260px] w-full rounded-2xl border border-white/10 bg-[#07100D] flex items-center justify-center text-xs text-[#A8B6AD]">
                        3D model yuklanmoqda...
                      </div>
                    )
                  }
                >
                  <Equipment3DViewer
                    slug={selected.slug}
                    fallbackImage={selected.image}
                    alt={selected.imageAlt || selected.title}
                    lang={lang}
                  />
                </Suspense>
                <TacticalSpecCard key={selected.slug} entry={selected} lang={lang} />
                <p className="text-xs sm:text-sm text-[#D6C7A9] leading-relaxed">
                  {localizeText(selected.desc, lang)}
                </p>
                {selected.keywords && selected.keywords.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {selected.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-lg bg-[#07100D]/80 border border-[#D6C7A9]/15 text-[11px] font-semibold text-[#E7C46A]"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {modalTab === 'ttx' && (
              <div className="overflow-x-auto rounded-xl border border-[#D6C7A9]/15 mb-2">
                <table className="w-full text-xs sm:text-sm border-collapse">
                  <tbody>
                    {selected.ttx.map(([k, v]) => (
                      <tr key={k} className="border-b border-[#D6C7A9]/10 last:border-b-0">
                        <th className="w-[46%] text-left py-2.5 px-3.5 text-xs font-semibold text-[#E7C46A] bg-[#07100D]/80">
                          {localizeText(k, lang)}
                        </th>
                        <td className="py-2.5 px-3.5 text-[#F5F2EB] font-mono-num text-xs sm:text-[13px]">
                          {localizeText(v, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {modalTab === 'parts' && selected.parts && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selected.parts.map((p, idx) => (
                  <div
                    key={p}
                    className="rounded-xl p-3 border border-[#D4A843]/25 bg-[#D4A843]/[0.06] flex items-start gap-2.5 text-xs text-[#F5F2EB]"
                  >
                    <span className="w-5 h-5 rounded-md bg-[#D4A843]/25 text-[#E7C46A] font-mono-num font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{localizeText(p, lang)}</span>
                  </div>
                ))}
              </div>
            )}

            {modalTab === 'facts' && (
              <div className="space-y-2.5">
                {selected.facts.map((f) => (
                  <div
                    key={f}
                    className="rounded-xl p-3.5 border border-[#49A57D]/35 bg-[#49A57D]/[0.08] flex items-start gap-2.5 text-xs sm:text-[13px] text-[#F5F2EB]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#49A57D] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{localizeText(f, lang)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3 flex-wrap">
              <div className="text-xs text-[#A8B6AD] space-y-0.5">
                <div>
                  {t.encSource}: <span className="text-[#D6C7A9]">{localizeText(selected.source, lang)}</span>
                </div>
                <div className="text-[11px] font-mono-num text-[#8E9E95]">
                  {localizeText('Yangilangan:', lang)} {LEGAL_META.updatedAt} · {localizeText('Mustaqil oʻquv materiali', lang)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const topic = selected.relatedTopic;
                  setSelected(null);
                  onPracticeTopic(topic);
                }}
                className="btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                {localizeText('Shu mavzudan 10 savol ishla', lang)}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
