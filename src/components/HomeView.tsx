import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Check,
  ChevronDown,
  Copy,
  Flame,
  Send,
  ShieldAlert,
  Target,
  Timer,
} from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { localizeText, type FullTranslations } from '../data/i18n';
import {
  ENC_ENTRIES,
  LEGAL_META,
  MILITARY_HEI_BONUS_RATE,
  OFFICIAL_MAX_TEST_SCORE,
  OFFICIAL_WEIGHTS,
  PQ3215_SOURCE_URL,
  RECOMMENDATION_VALID_YEARS,
  SECTIONS,
  STUDY_WEIGHT_MAP,
  UNIT_QUOTA_PCT,
} from '../data/seed';
import type { LangCode, PageId, SectionKey } from '../types/qalqon';
import { calculateMilitaryBonus50 } from '../utils/qalqonLogic';
import { ErrorBoundary } from './ErrorBoundary';
import { FallbackShield2D } from './FallbackShield2D';

const Shield3D = lazy(() => import('./Shield3D'));

interface HomeViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedCount: number;
  pendingCount: number;
  streak?: number;
  xp?: number;
  lastTestScore110?: number;
  isAuthenticated?: boolean;
  onStartDiagnostic20: () => void;
  onStartExam100: () => void;
  onStartDaily10: () => void;
  onStartTicket1: () => void;
  onNavigate: (page: PageId) => void;
  onPracticeTopic: (topicId: string) => void;
  onOpenLogin?: () => void;
}

const DIST_DATA: { key: SectionKey; count: number; weight: number; maxPts: number }[] = [
  { key: 'COMBAT', count: 40, weight: 1.2, maxPts: 48 },
  { key: 'SPIRITUAL', count: 20, weight: 1.1, maxPts: 22 },
  { key: 'MATH', count: 10, weight: 1.0, maxPts: 10 },
  { key: 'PHYSICS', count: 10, weight: 1.0, maxPts: 10 },
  { key: 'LOGIC', count: 20, weight: 1.0, maxPts: 20 },
];

export function HomeView({
  t,
  lang,
  approvedCount,
  streak = 0,
  xp = 0,
  lastTestScore110 = 0,
  isAuthenticated = false,
  onStartDiagnostic20,
  onStartExam100,
  onStartDaily10,
  onStartTicket1,
  onNavigate,
  onPracticeTopic,
  onOpenLogin,
}: HomeViewProps) {
  // Interactive PQ-3215 110-point calculator state
  const [cCombat, setCCombat] = useState(30);
  const [cSpiritual, setCSpiritual] = useState(15);
  const [cMath, setCMath] = useState(7);
  const [cPhysics, setCPhysics] = useState(7);
  const [cLogic, setCLogic] = useState(15);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const calcTestScore = useMemo(
    () =>
      Math.min(
        OFFICIAL_MAX_TEST_SCORE,
        Math.round(
          (cCombat * OFFICIAL_WEIGHTS.COMBAT +
            cSpiritual * OFFICIAL_WEIGHTS.SPIRITUAL +
            cMath * OFFICIAL_WEIGHTS.MATH +
            cPhysics * OFFICIAL_WEIGHTS.PHYSICS +
            cLogic * OFFICIAL_WEIGHTS.LOGIC) *
            10
        ) / 10
      ),
    [cCombat, cSpiritual, cMath, cPhysics, cLogic]
  );
  const militaryBonus = calculateMilitaryBonus50(calcTestScore);
  const militaryTotal = Math.round((calcTestScore + militaryBonus) * 10) / 10;

  const chartData = useMemo(
    () =>
      DIST_DATA.map((d) => ({
        name: localizeText(SECTIONS[d.key].label.split(' ')[0], lang),
        full: localizeText(SECTIONS[d.key].label, lang),
        count: d.count,
        weight: d.weight,
        maxPts: d.maxPts,
        color: SECTIONS[d.key].color,
      })),
    [lang]
  );

  const featuredArticles = ENC_ENTRIES.slice(0, 3);

  const faqItems = [
    {
      q: "Bu rasmiy davlat saytimi?",
      a: LEGAL_META.disclaimer,
    },
    {
      q: "110 ballik test hisobi qanday ishlaydi?",
      a: `PQ-3215 (31.01.2020) ga muvofiq: Jangovar tayyorgarlik 40×1.2=48 ball, Ma'naviy-ma'rifiy 20×1.1=22 ball, Mantiqiy savollar 20×1=20 ball, Matematika 10×1=10 ball, Fizika 10×1=10 ball. Jami eng yuqori test natijasi — 110 ball, vaqt — 3 soat (180 daq.). Harbiy OTMga kirishda to'plangan ballga +${Math.round(MILITARY_HEI_BONUS_RATE * 100)}% qo'shimcha ball beriladi; fuqarolik OTMlarda esa alohida kvota bo'yicha tanlov o'tkaziladi.`,
    },
    {
      q: "Diagnostika uchun roʻyxatdan oʻtish kerakmi?",
      a: "Yoʻq. 20 savollik va 15 daqiqalik bepul diagnostikani roʻyxatdan oʻtmasdan darhol boshlash mumkin. Natijada kuchli va zaif mavzular hamda 7 kunlik reja koʻrsatiladi.",
    },
    {
      q: "Internet uzilib qolsa javoblar yoʻqoladimi?",
      a: "Yoʻq. Test javoblari qurilmangizda avtomatik saqlanadi va internet qaytmaguncha simulyatsiyani davom ettirishingiz mumkin.",
    },
  ];

  const shareText = `Qalqon platformasida tayyorgarlik natijam: ${
    lastTestScore110 > 0
      ? `${lastTestScore110} / ${OFFICIAL_MAX_TEST_SCORE} ball`
      : `${calcTestScore} / ${OFFICIAL_MAX_TEST_SCORE} ball (kalkulyator)`
  }. Siz ham bepul diagnostikani sinab koʻring!`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    typeof window !== 'undefined' ? window.location.origin : ''
  )}&text=${encodeURIComponent(shareText)}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be restricted in iframe
    }
  };

  return (
    <div className="animate-fade-up pb-16 space-y-14">
      {/* HERO — "Start now" screen with real lazy-loaded 3D shield */}
      <section className="max-w-[1240px] mx-auto px-5 pt-8 sm:pt-12 md:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] uppercase text-[#D4A843]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{localizeText("Mustaqil oʻquv platformasi · davlat organi emas", lang)}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F5F2EB] leading-[1.12] tracking-tight">
              {localizeText("Tavsiyanoma testiga aniq reja bilan tayyorlan.", lang)}
            </h1>

            <p className="text-base sm:text-lg text-[#A9B5AE] leading-relaxed max-w-[580px]">
              {localizeText(
                "100 savol, 5 yoʻnalish, 3 soat (180 daq.), rasmiy ball hisobi (110 ball). Bepul diagnostikani boshlang va 7 kunlik shaxsiy rejangizni oling.",
                lang
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartDiagnostic20}
                className="btn-gold-primary px-6 py-3.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Target className="w-4 h-4" />
                <span>{localizeText("Bepul diagnostikani boshla", lang)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onStartExam100}
                className="btn-sand-secondary px-6 py-3.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Timer className="w-4 h-4 text-[#D4A843]" />
                <span>{localizeText("100 savollik simulyatsiya", lang)}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#D6C7A9]/15 max-w-[520px]">
              <div>
                <div className="font-mono-num text-xl font-bold text-[#F5F2EB]">20 / 15</div>
                <div className="text-[11px] text-[#A9B5AE]">
                  {localizeText("Diagnostika (savol/daq.)", lang)}
                </div>
              </div>
              <div>
                <div className="font-mono-num text-xl font-bold text-[#D4A843]">110 ball</div>
                <div className="text-[11px] text-[#A9B5AE]">
                  {localizeText("Maksimal test bali", lang)}
                </div>
              </div>
              <div>
                <div className="font-mono-num text-xl font-bold text-[#F5F2EB]">
                  {approvedCount}
                </div>
                <div className="text-[11px] text-[#A9B5AE]">
                  {localizeText("Manbali savollar bazasi", lang)}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full max-w-[380px] h-[300px] sm:h-[360px] rounded-3xl border border-[#D6C7A9]/15 bg-[#0C1914]/55 relative overflow-hidden">
              <ErrorBoundary fallback={<FallbackShield2D />}>
                <Suspense fallback={<FallbackShield2D />}>
                  <Shield3D />
                </Suspense>
              </ErrorBoundary>
            </div>
          </div>
        </div>
      </section>

      {/* 40/20/10/10/20 DISTRIBUTION DIAGRAM + PQ-3215 110-POINT CALCULATOR */}
      <section className="max-w-[1240px] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 qalqon-card p-6 space-y-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D4A843]">
              {localizeText("Rasmiy taqsimot · 100 savol", lang)}
            </div>
            <h2 className="text-xl font-bold text-[#F5F2EB] mt-1">
              {localizeText("40 / 20 / 10 / 10 / 20 ballar vazni", lang)}
            </h2>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 6, right: 20, top: 4, bottom: 4 }}>
                <XAxis type="number" domain={[0, 50]} hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={128}
                  tick={{ fill: '#D6C7A9', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(214,199,169,0.06)' }}
                  contentStyle={{
                    background: '#07100D',
                    border: '1px solid rgba(212,168,67,0.35)',
                    borderRadius: 10,
                    fontSize: 12,
                    color: '#F5F2EB',
                  }}
                  formatter={(_val: unknown, _name: unknown, props: { payload?: { count: number; weight: number; maxPts: number } }) => {
                    const p = props.payload;
                    return p ? [`${p.count} savol × ${p.weight} = ${p.maxPts} ball`, 'Maks'] : ['', ''];
                  }}
                />
                <Bar dataKey="maxPts" radius={[0, 8, 8, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {DIST_DATA.map((d) => (
              <div key={d.key} className="rounded-xl border border-[#D6C7A9]/15 bg-[#07100D]/70 p-2.5">
                <div className="font-semibold text-[#F5F2EB] truncate">
                  {localizeText(SECTIONS[d.key].label, lang)}
                </div>
                <div className="font-mono-num text-[#D4A843] mt-0.5">
                  {d.count} × {d.weight} = {d.maxPts}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onStartTicket1}
            className="btn-sand-secondary px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{localizeText("1-biletni (50 savol) boshlash", lang)}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* PQ-3215 110-point Calculator */}
        <div className="lg:col-span-6 qalqon-card p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#49A57D] flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                {localizeText("Interaktiv kalkulyator · PQ-3215", lang)}
              </div>
              <h2 className="text-xl font-bold text-[#F5F2EB] mt-1">
                {localizeText("110 ballik test natijasi hisobi", lang)}
              </h2>
            </div>
            <div className="text-right">
              <div className="font-mono-num text-3xl font-extrabold gold-gradient-text">
                {calcTestScore}
              </div>
              <div className="text-[11px] text-[#A9B5AE] font-mono-num">
                / {OFFICIAL_MAX_TEST_SCORE} ball
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { label: 'Jangovar tayyorgarlik (×1.2)', value: cCombat, max: 40, set: setCCombat },
              { label: "Ma'naviy-ma'rifiy (×1.1)", value: cSpiritual, max: 20, set: setCSpiritual },
              { label: 'Mantiqiy savollar (×1.0)', value: cLogic, max: 20, set: setCLogic },
              { label: 'Matematika (×1.0)', value: cMath, max: 10, set: setCMath },
              { label: 'Fizika (×1.0)', value: cPhysics, max: 10, set: setCPhysics },
            ].map((row) => (
              <label key={row.label} className="block space-y-1">
                <div className="flex items-center justify-between text-[#D6C7A9]">
                  <span>{localizeText(row.label, lang)}</span>
                  <span className="font-mono-num font-bold text-[#F5F2EB]">
                    {row.value} / {row.max}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={row.max}
                  value={row.value}
                  onChange={(e) => row.set(Number(e.target.value))}
                  className="w-full accent-[#D4A843] cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#49A57D]/30 bg-[#07100D]/75 p-3">
              <div className="text-[#49A57D] font-semibold">
                {localizeText(`Harbiy OTM (+${Math.round(MILITARY_HEI_BONUS_RATE * 100)}%)`, lang)}
              </div>
              <div className="font-mono-num text-sm font-bold text-[#F5F2EB] mt-0.5">
                {calcTestScore} + {militaryBonus} = {militaryTotal} ball
              </div>
            </div>
            <div className="rounded-xl border border-[#D6C7A9]/20 bg-[#07100D]/75 p-3">
              <div className="text-[#D4A843] font-semibold">
                {localizeText('Fuqarolik OTM', lang)}
              </div>
              <div className="text-[#A9B5AE] mt-0.5 leading-snug">
                {localizeText('Foizli ustama berilmaydi; alohida qabul kvotasi.', lang)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D6C7A9]/15 text-xs">
            <span className="text-[#A9B5AE]">
              {localizeText(`Qism kvotasi: ${UNIT_QUOTA_PCT}% · Amal qilishi: ${RECOMMENDATION_VALID_YEARS} yil · `, lang)}
              <a
                href={PQ3215_SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4A843] hover:underline font-mono-num"
              >
                PQ-3215 (31.01.2020)
              </a>
            </span>
            <button
              type="button"
              onClick={onStartDiagnostic20}
              className="text-[#D4A843] font-semibold hover:underline cursor-pointer"
            >
              {localizeText("Taxminiy balni tekshir", lang)}
            </button>
          </div>
        </div>
      </section>

      {/* TOPIC MAP (NON-OFFICIAL STUDY WEIGHTS) + DAILY CHALLENGE / STREAK / HONEST LEAGUE */}
      <section className="max-w-[1240px] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 qalqon-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D4A843]">
                {localizeText("Oʻquv xaritasi (bu rasmiy taqsimot emas)", lang)}
              </div>
              <h2 className="text-xl font-bold text-[#F5F2EB] mt-1">
                {localizeText("Mavzular va oʻquv vaznlari", lang)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('topics')}
              className="text-xs font-semibold text-[#D4A843] hover:underline cursor-pointer"
            >
              {localizeText("Barcha 24 fanni koʻrish →", lang)}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {STUDY_WEIGHT_MAP.slice(0, 9).map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => onPracticeTopic(m.label)}
                className="text-left rounded-xl p-3 border border-[#D6C7A9]/15 bg-[#07100D]/70 hover:border-[#D4A843]/45 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F5F2EB] truncate">
                    {localizeText(m.label, lang)}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#D4A843] shrink-0">
                    {m.weight}
                  </span>
                </div>
                <div className="text-[10.5px] text-[#A9B5AE] mt-1">
                  {localizeText(SECTIONS[m.section].label, lang)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Daily challenge + honest league (zero fake rivals!) */}
        <div className="lg:col-span-4 qalqon-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#49A57D] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                {localizeText("Kunlik chellenj", lang)}
              </div>
              <span className="font-mono-num text-xs text-[#D4A843]">
                {streak} {localizeText("kun", lang)}
              </span>
            </div>

            <h3 className="text-lg font-bold text-[#F5F2EB]">
              {localizeText("Har kuni 10 ta bir xil savol", lang)}
            </h3>
            <p className="text-xs text-[#A9B5AE] leading-relaxed">
              {localizeText(
                "Haftalik liga halol: faqat shu hafta ishlagan ishtirokchilar koʻrinadi. Hech qanday uydirma raqib yoki soxta reyting yoʻq.",
                lang
              )}
            </p>

            <div className="rounded-xl p-3.5 border border-[#D6C7A9]/15 bg-[#07100D]/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#D4A843]" />
                <span className="text-xs font-semibold text-[#F5F2EB]">
                  {isAuthenticated
                    ? localizeText("Sizning haftalik XP", lang)
                    : localizeText("Haftalik liga (kirgandan keyin)", lang)}
                </span>
              </div>
              <span className="font-mono-num text-sm font-bold text-[#D4A843]">{xp} XP</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onStartDaily10}
              className="btn-gold-primary w-full py-3 rounded-xl text-xs font-bold cursor-pointer"
            >
              {localizeText("Kunlik 10 savolni boshlash", lang)}
            </button>
            {!isAuthenticated && onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="btn-sand-secondary w-full py-2.5 rounded-xl text-xs cursor-pointer"
              >
                {localizeText("Tizimga kirish (natijani saqlash)", lang)}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3 FEATURED ARTICLES FROM MILITARY ENCYCLOPEDIA */}
      <section className="max-w-[1240px] mx-auto px-5 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D4A843] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {localizeText("Harbiy ensiklopediya", lang)}
            </div>
            <h2 className="text-2xl font-bold text-[#F5F2EB] mt-1">
              {localizeText("3 ta muhim maqola", lang)}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('encyclopedia')}
            className="text-xs font-semibold text-[#D4A843] hover:underline cursor-pointer"
          >
            {localizeText("Hammasini koʻrish →", lang)}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredArticles.map((art) => (
            <button
              key={art.slug}
              type="button"
              onClick={() => onNavigate('encyclopedia')}
              className="text-left qalqon-card overflow-hidden group hover:border-[#D4A843]/45 transition-colors cursor-pointer flex flex-col"
            >
              {art.image && (
                <div className="h-44 w-full overflow-hidden bg-[#07100D]">
                  <img
                    src={art.image}
                    alt={localizeText(art.imageAlt || art.title, lang)}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#D4A843]">
                    {localizeText(art.cat, lang)}
                  </div>
                  <h3 className="text-base font-bold text-[#F5F2EB] mt-1">
                    {localizeText(art.title, lang)}
                  </h3>
                  <p className="text-xs text-[#A9B5AE] mt-1.5 line-clamp-2 leading-relaxed">
                    {localizeText(art.desc, lang)}
                  </p>
                </div>
                <div className="text-[11px] text-[#D6C7A9] font-mono-num">
                  {localizeText(art.source, lang)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FAQ + SHARE RESULT CARD */}
      <section className="max-w-[1240px] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-xl font-bold text-[#F5F2EB] mb-3">
            {localizeText("Tez-tez beriladigan savollar", lang)}
          </h2>
          {faqItems.map((item, idx) => (
            <div key={item.q} className="qalqon-card overflow-hidden">
              <button
                type="button"
                aria-expanded={openFaq === idx}
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-sm font-semibold text-[#F5F2EB]">
                  {localizeText(item.q, lang)}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#D4A843] shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-[#A9B5AE] leading-relaxed">
                  {localizeText(item.a, lang)}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 qalqon-card p-6 aurora-border flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D4A843]">
              {localizeText("Natijani ulashish", lang)}
            </div>
            <h3 className="text-xl font-bold text-[#F5F2EB]">
              {localizeText("Doʻstingizga Telegram orqali yuboring", lang)}
            </h3>
            <p className="text-xs text-[#A9B5AE] leading-relaxed">
              {localizeText(shareText, lang)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-primary flex-1 py-3 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{localizeText("Telegram orqali ulashish", lang)}</span>
            </a>
            <button
              type="button"
              onClick={() => void handleCopyShare()}
              className="btn-sand-secondary py-3 px-4 rounded-xl text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#49A57D]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? localizeText("Nusxalandi", lang) : localizeText("Nusxa olish", lang)}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Unused `t` reference guard */}
      <span className="sr-only">{t.brandSub}</span>
    </div>
  );
}
