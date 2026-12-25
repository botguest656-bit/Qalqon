import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Gauge,
  Hourglass,
  TrendingDown,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { localizeText, type FullTranslations } from '../data/i18n';
import { SECTION_ORDER, SECTIONS } from '../data/seed';
import type { ExamHistoryEntry, LangCode, SectionKey } from '../types/qalqon';
import { computeDashboardStats, formatNumberSpaced, formatTime } from '../utils/qalqonLogic';

interface DashboardViewProps {
  t: FullTranslations;
  lang: LangCode;
  history: ExamHistoryEntry[];
  xp: number;
  streak: number;
  onPracticeSection: (section: SectionKey) => void;
  onPracticeWeak: () => void;
}

function formatTotalDuration(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    return `${h}s ${m}d`;
  }
  return formatTime(safe);
}

export function DashboardView({
  t,
  lang,
  history,
  xp,
  streak,
  onPracticeSection,
  onPracticeWeak,
}: DashboardViewProps) {
  const uid = useId().replace(/:/g, '');
  const ringGradId = `ring-grad-${uid}`;
  const areaGradId = `area-grad-${uid}`;
  const radarGradId = `radar-grad-${uid}`;
  const stats = computeDashboardStats(history);
  const circ = 2 * Math.PI * 52;
  const dashOffset = circ - (circ * stats.avgPct) / 100;

  const localizedBarData = stats.sectionData.map((d) => ({
    ...d,
    displayName: t.sections[d.key],
  }));

  const localizedTimeData = stats.sectionTimeData.map((d) => ({
    ...d,
    displayName: t.sections[d.key],
  }));

  const hasTimeData = localizedTimeData.some((d) => d.avgSec > 0);

  const weakestSections = [...stats.sectionData]
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  const hasAttempts = history.length > 0;
  const areaSource = hasAttempts
    ? [...stats.timelineData].reverse()
    : [
        { attempt: '#1', pct: 0 },
        { attempt: '#2', pct: 0 },
      ];

  const latest = stats.latestExam;
  const latestPassed = latest ? latest.pct >= 70 : false;

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.dashTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[680px]">{t.dashDesc}</p>
        </div>

        <button
          type="button"
          onClick={onPracticeWeak}
          className="btn-aurora-primary px-4 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer shrink-0"
        >
          {t.dashPracticeWeak}
        </button>
      </div>

      {/* Row 1: Latest Exam Results Snapshot KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <div className="glass-surface aurora-border rounded-2xl p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{localizeText('Oxirgi imtihon natijasi', lang)}</span>
            <Award className="w-4 h-4 text-pink-400" />
          </div>
          {latest ? (
            <>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold font-mono-num text-white">
                  {latest.pct}%
                </span>
                <span className="text-xs font-mono-num text-slate-300">
                  {latest.score}/{latest.total}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    latestPassed ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {latestPassed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {latestPassed
                    ? localizeText('O‘tdi', lang)
                    : localizeText('Qayta mashq', lang)}
                </span>
                <span className="font-mono-num text-slate-400 truncate max-w-[120px]">
                  {latest.date.slice(0, 10)}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="text-2xl font-extrabold font-mono-num text-slate-500">—</div>
              <div className="text-[11px] text-slate-400">
                {localizeText('Hali imtihon topshirilmagan', lang)}
              </div>
            </>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-2 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{localizeText('O‘rtacha natijaga nisbatan', lang)}</span>
            {stats.deltaVsAvg >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="flex items-baseline gap-2.5">
            <span
              className={`text-3xl font-extrabold font-mono-num ${
                !latest
                  ? 'text-slate-500'
                  : stats.deltaVsAvg >= 0
                    ? 'text-emerald-300'
                    : 'text-rose-300'
              }`}
            >
              {latest ? `${stats.deltaVsAvg >= 0 ? '+' : ''}${stats.deltaVsAvg}%` : '—'}
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            {localizeText('Umumiy o‘rtacha:', lang)}{' '}
            <strong className="font-mono-num text-sky-300">{stats.avgPct}%</strong> ·{' '}
            {localizeText('Eng yaxshi:', lang)}{' '}
            <strong className="font-mono-num text-pink-300">{stats.bestPct}%</strong>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-2 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{localizeText('Jami urinishlar & savollar', lang)}</span>
            <Activity className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold font-mono-num text-white">
              {stats.totalExams}
            </span>
            <span className="text-xs font-mono-num text-sky-300">
              {formatNumberSpaced(stats.totalQuestionsAnswered)} {t.topicsQuestions}
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            {localizeText('Muvaffaqiyatli (≥70%):', lang)}{' '}
            <strong className="font-mono-num text-emerald-300">
              {stats.passedCount}/{stats.totalExams}
            </strong>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-2 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{localizeText('Vaqt taqsimoti', lang)}</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold font-mono-num text-white">
              {stats.avgSecPerQ > 0 ? `${stats.avgSecPerQ}s` : '—'}
            </span>
            <span className="text-xs text-slate-400">
              {localizeText('/ savol', lang)}
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            {localizeText('Jami sarflangan:', lang)}{' '}
            <strong className="font-mono-num text-emerald-300">
              {stats.totalDurationSec > 0 ? formatTotalDuration(stats.totalDurationSec) : '00:00'}
            </strong>
          </div>
        </div>
      </div>

      {/* Row 2: Time Distribution Insights Strip + Average Time/Section Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              {localizeText('Tezlik tahlili', lang)}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {localizeText(
                'Har bir savol uchun chegara 45 soniya. Eng tez va eng ko‘p vaqt ketgan bo‘limlar:',
                lang
              )}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl p-3.5 border border-emerald-400/30 bg-emerald-500/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{localizeText('Eng tez bo‘lim', lang)}</span>
                </div>
                <div className="text-sm font-bold text-white truncate mt-0.5">
                  {stats.fastestSection ? t.sections[stats.fastestSection.key] : '—'}
                </div>
              </div>
              <span className="font-mono-num text-sm font-extrabold text-emerald-300 shrink-0">
                {stats.fastestSection ? `${stats.fastestSection.avgSec}s` : '—'}
              </span>
            </div>

            <div className="rounded-xl p-3.5 border border-rose-400/30 bg-rose-500/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
                  <Hourglass className="w-3.5 h-3.5" />
                  <span>{localizeText('Eng ko‘p vaqt', lang)}</span>
                </div>
                <div className="text-sm font-bold text-white truncate mt-0.5">
                  {stats.slowestSection ? t.sections[stats.slowestSection.key] : '—'}
                </div>
              </div>
              <span className="font-mono-num text-sm font-extrabold text-rose-300 shrink-0">
                {stats.slowestSection ? `${stats.slowestSection.avgSec}s` : '—'}
              </span>
            </div>

            <div className="rounded-xl p-3.5 border border-sky-400/30 bg-sky-500/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                  <Gauge className="w-3.5 h-3.5" />
                  <span>{localizeText('Oxirgi imtihon vaqti', lang)}</span>
                </div>
                <div className="text-xs text-slate-300 mt-0.5 truncate">
                  {latest ? localizeText(latest.mode, lang) : '—'}
                </div>
              </div>
              <span className="font-mono-num text-sm font-extrabold text-sky-300 shrink-0">
                {latest?.durationSec ? formatTotalDuration(latest.durationSec) : '—'}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-white">
              {localizeText('Bo‘limlar bo‘yicha o‘rtacha javob vaqti (soniya)', lang)}
            </h3>
            <span className="text-[11px] font-mono-num text-sky-300">Max: 45s</span>
          </div>
          {hasTimeData ? (
            <div className="h-[225px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedTimeData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="displayName"
                    stroke="#94A3B8"
                    fontSize={10}
                    tickLine={false}
                    tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)}
                  />
                  <YAxis domain={[0, 45]} stroke="#94A3B8" fontSize={11} tickLine={false} unit="s" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0C1224',
                      border: '1px solid rgba(56,189,248,0.45)',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`${value}s`, localizeText('O‘rtacha vaqt', lang)]}
                  />
                  <ReferenceLine
                    y={30}
                    stroke="#EC4899"
                    strokeDasharray="4 4"
                    label={{ value: '30s', fill: '#F472B6', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Bar dataKey="avgSec" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {localizedTimeData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[225px] flex flex-col items-center justify-center text-center px-6 rounded-2xl border border-dashed border-white/15 bg-[#060914]/45">
              <Clock className="w-8 h-8 text-sky-400/70 mb-2.5" />
              <p className="text-sm font-semibold text-slate-200 mb-1">
                {localizeText('Vaqt statistikasi hali to‘planmagan', lang)}
              </p>
              <p className="text-xs text-slate-400 max-w-sm">
                {localizeText(
                  'Keyingi test yoki 100 savollik imtihonni yakunlaganingizda har bir bo‘limga sarflangan o‘rtacha soniyalar shu yerda ko‘rinadi.',
                  lang
                )}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Recharts Row: Dynamics + Section Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <div className="glass-surface rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">{t.dashDynamicsChart}</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaSource} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.45} />
                    <stop offset="50%" stopColor="#3B82F6" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="attempt" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1224',
                    border: '1px solid rgba(56,189,248,0.45)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, t.dashReadiness]}
                />
                <ReferenceLine
                  y={70}
                  stroke="#10B981"
                  strokeDasharray="4 4"
                  label={{ value: '70%', fill: '#34D399', fontSize: 10, position: 'insideTopRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="pct"
                  stroke="#38BDF8"
                  strokeWidth={2.5}
                  fill={`url(#${areaGradId})`}
                  activeDot={{ r: 5, fill: '#EC4899', stroke: '#060914', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">{t.dashSectionChart}</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={localizedBarData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="displayName"
                  stroke="#94A3B8"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(v: string) => (v.length > 10 ? `${v.slice(0, 9)}…` : v)}
                />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1224',
                    border: '1px solid rgba(236,72,153,0.45)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, t.dashSectionsTitle]}
                />
                <Bar dataKey="pct" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {localizedBarData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 24-Subject RadarChart */}
      <div className="glass-surface aurora-border rounded-2xl p-6 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-bold text-white">{t.dashRadarChart}</h3>
          <span className="text-xs font-mono-num text-sky-300">24 / 24 fan</span>
        </div>
        <div className="h-[360px] sm:h-[420px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={stats.radarData}>
              <defs>
                <linearGradient id={radarGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.55} />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.55} />
                </linearGradient>
              </defs>
              <PolarGrid stroke="rgba(255,255,255,0.12)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#CBD5E1', fontSize: 10 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: '#94A3B8', fontSize: 9 }}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0C1224',
                  border: '1px solid rgba(16,185,129,0.45)',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
                formatter={(value, _name, item) => [
                  `${value}%`,
                  localizeText(String((item?.payload as { fullName?: string })?.fullName ?? ''), lang),
                ]}
              />
              <Radar
                name={t.dashReadiness}
                dataKey="score"
                stroke="#38BDF8"
                strokeWidth={2}
                fill={`url(#${radarGradId})`}
                fillOpacity={0.75}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ring + Section Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="glass-surface rounded-2xl p-6 flex items-center gap-5">
          <svg
            width="128"
            height="128"
            viewBox="0 0 128 128"
            className="shrink-0"
            aria-label={`${t.dashReadiness} ${stats.avgPct}%`}
          >
            <defs>
              <linearGradient id={ringGradId} x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="35%" stopColor="#EC4899" />
                <stop offset="70%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <circle cx="64" cy="64" r="52" stroke="rgba(255,255,255,0.09)" strokeWidth="10" fill="none" />
            <circle
              cx="64"
              cy="64"
              r="52"
              stroke={`url(#${ringGradId})`}
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 64 64)"
            />
            <text
              x="64"
              y="71"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="24"
              fontFamily="'IBM Plex Mono', monospace"
              fontWeight="700"
            >
              {stats.avgPct}%
            </text>
          </svg>

          <div>
            <div className="text-xs font-medium text-slate-400">{t.dashReadiness}</div>
            <div className="text-xl font-bold text-white mt-0.5">
              {stats.avgPct >= 70 ? t.dashGoodLevel : t.dashNeedPractice}
            </div>
            <div className="text-xs font-mono-num text-emerald-300 mt-1.5">
              {xp} XP · {streak} {t.studyStreak}
            </div>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-white mb-4">{t.dashSectionsTitle}</h3>
          <div className="space-y-3">
            {SECTION_ORDER.map((sec) => {
              const d = stats.sectionData.find((x) => x.key === sec)!;
              return (
                <div key={sec}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-medium">{t.sections[sec]}</span>
                    <span className="font-mono-num text-slate-300">
                      {d.correct}/{d.total} ({d.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${d.pct}%`,
                        backgroundColor: SECTIONS[sec].color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Weakest 3 + Attempt History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-surface rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">{t.dashWeakTitle}</h3>
          <div className="space-y-2.5">
            {weakestSections.map((w, idx) => (
              <div
                key={w.key}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-white/10 bg-[#060914]/55"
              >
                <div>
                  <strong className="text-sm text-white">
                    {idx + 1}. {t.sections[w.key]}
                  </strong>
                  <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                    {t.dashCurrentScore}: {w.pct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPracticeSection(w.key)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 bg-[#0C1224]/75 text-slate-100 hover:border-sky-400/55 cursor-pointer"
                >
                  {t.dashPracticeBtn}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">{t.dashHistoryTitle}</h3>
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">{t.dashHistoryEmpty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs text-sky-300">
                    <th className="py-2 pr-3">{t.dashColDate}</th>
                    <th className="py-2 pr-3">{t.dashColMode}</th>
                    <th className="py-2 pr-3 text-right">{localizeText('Vaqt', lang)}</th>
                    <th className="py-2 text-right">{t.dashColResult}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 8).map((h, i) => (
                    <tr
                      key={`${h.date}-${h.mode}-${i}`}
                      className="border-b border-white/[0.06] last:border-b-0"
                    >
                      <td className="py-2.5 pr-3 font-mono-num text-xs text-slate-300 whitespace-nowrap">
                        {h.date.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-200 text-xs sm:text-sm">
                        {localizeText(h.mode, lang)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-num text-xs text-slate-400 whitespace-nowrap">
                        {h.durationSec ? formatTotalDuration(h.durationSec) : '—'}
                      </td>
                      <td
                        className={`py-2.5 text-right font-mono-num text-xs font-semibold whitespace-nowrap ${
                          h.pct >= 70 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {h.score}/{h.total} ({h.pct}%)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
