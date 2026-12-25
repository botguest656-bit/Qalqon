import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { localizeText, type FullTranslations } from '../data/i18n';
import { SECTION_ORDER, SECTIONS } from '../data/seed';
import type { ExamHistoryEntry, LangCode, SectionKey } from '../types/qalqon';
import { computeDashboardStats } from '../utils/qalqonLogic';

interface DashboardViewProps {
  t: FullTranslations;
  lang: LangCode;
  history: ExamHistoryEntry[];
  xp: number;
  streak: number;
  onPracticeSection: (section: SectionKey) => void;
  onPracticeWeak: () => void;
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
  const stats = computeDashboardStats(history);
  const circ = 2 * Math.PI * 52;
  const dashOffset = circ - (circ * stats.avgPct) / 100;

  const localizedBarData = stats.barData.map((d) => ({
    ...d,
    displayName: t.sections[d.section],
  }));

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
          className="btn-gold-primary px-4 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer shrink-0"
        >
          {t.dashPracticeWeak}
        </button>
      </div>

      {/* Interactive Recharts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <div className="glass-surface rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">{t.dashDynamicsChart}</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E8C56E" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#4A7C59" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F1B2D',
                    border: '1px solid rgba(232,197,110,0.4)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, t.dashReadiness]}
                />
                <ReferenceLine y={70} stroke="#65A377" strokeDasharray="4 4" label={{ value: '70%', fill: '#86EFAC', fontSize: 10, position: 'insideTopRight' }} />
                <Area
                  type="monotone"
                  dataKey="pct"
                  stroke="#E8C56E"
                  strokeWidth={2.5}
                  fill={`url(#${areaGradId})`}
                  activeDot={{ r: 5, fill: '#E8C56E', stroke: '#070B14', strokeWidth: 2 }}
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
                    backgroundColor: '#0F1B2D',
                    border: '1px solid rgba(96,165,250,0.45)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, t.dashSectionsTitle]}
                />
                <Bar dataKey="pct" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {localizedBarData.map((entry) => (
                    <Cell key={entry.section} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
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
                <stop offset="0%" stopColor="#65A377" />
                <stop offset="50%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#E8C56E" />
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
            <div className="text-xs font-mono-num text-[#E8C56E] mt-1.5">
              {xp} XP · {streak} {t.studyStreak}
            </div>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-white mb-4">{t.dashSectionsTitle}</h3>
          <div className="space-y-3">
            {SECTION_ORDER.map((sec) => {
              const d = stats.sectionStats[sec];
              return (
                <div key={sec}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-medium">{t.sections[sec]}</span>
                    <span className="font-mono-num text-slate-300">
                      {d.c}/{d.t} ({d.pct}%)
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
            {stats.weakestSections.map((w, idx) => (
              <div
                key={w.section}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-white/10 bg-[#070B14]/45"
              >
                <div>
                  <strong className="text-sm text-white">
                    {idx + 1}. {t.sections[w.section]}
                  </strong>
                  <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                    {t.dashCurrentScore}: {w.pct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPracticeSection(w.section)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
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
                  <tr className="border-b border-white/10 text-left text-xs text-[#E8C56E]">
                    <th className="py-2 pr-3">{t.dashColDate}</th>
                    <th className="py-2 pr-3">{t.dashColMode}</th>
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
                        {h.date}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-200 text-xs sm:text-sm">
                        {localizeText(h.mode, lang)}
                      </td>
                      <td
                        className={`py-2.5 text-right font-mono-num text-xs font-semibold whitespace-nowrap ${
                          h.pct >= 70 ? 'text-[#86EFAC]' : 'text-[#FCD34D]'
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
