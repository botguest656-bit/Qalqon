import { ArrowRight, BookOpen, ChevronDown, Target, Trophy } from 'lucide-react';
import { useId, useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { ALL_TOPICS, FAQ_ITEMS, PARTNERS, SECTIONS } from '../data/seed';
import type { LangCode, PageId } from '../types/qalqon';

interface HomeViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedCount: number;
  pendingCount: number;
  onStartExam100: () => void;
  onStartDaily10: () => void;
  onStartTicket1: () => void;
  onNavigate: (page: PageId) => void;
  onPracticeTopic: (topicId: string) => void;
}

export function HomeView({
  t,
  lang,
  approvedCount,
  pendingCount,
  onStartExam100,
  onStartDaily10,
  onStartTicket1,
  onNavigate,
  onPracticeTopic,
}: HomeViewProps) {
  const uid = useId().replace(/:/g, '');
  const topoGradId = `topo-grad-${uid}`;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const steps = [
    { num: '01', label: t.step1Label, title: t.step1Title, desc: t.step1Desc, color: 'text-emerald-300' },
    { num: '02', label: t.step2Label, title: t.step2Title, desc: t.step2Desc, color: 'text-sky-300' },
    { num: '03', label: t.step3Label, title: t.step3Title, desc: t.step3Desc, color: 'text-pink-300' },
    { num: '04', label: t.step4Label, title: t.step4Title, desc: t.step4Desc, color: 'text-rose-300' },
  ];

  const tips = [
    {
      icon: Target,
      accent: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/12',
      title: localizeText('Kunlik 2×25 rejim', lang),
      desc: localizeText(
        'Har bir 50 talik biletni 2 ta 25 savollik qismga bo‘lib yechish xotirani tezroq mustahkamlaydi.',
        lang
      ),
    },
    {
      icon: BookOpen,
      accent: 'text-sky-300 border-sky-400/30 bg-sky-500/12',
      title: localizeText('3D Ensiklopediya bilan yodlang', lang),
      desc: localizeText(
        'AK-74, SVD, granatalar va minalarning real 3D ko‘rinishi va TTX jadvalini ko‘rib chiqing.',
        lang
      ),
    },
    {
      icon: Trophy,
      accent: 'text-pink-300 border-pink-400/30 bg-pink-500/12',
      title: localizeText('45 soniyali taymerga o‘rganing', lang),
      desc: localizeText(
        'Real imtihonda 100 ta aralash savolga tez javob berish uchun har bir savolni 45 soniyada mashq qiling.',
        lang
      ),
    },
  ];

  return (
    <div className="animate-fade-up pb-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-10 sm:py-16 md:py-20">
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.20] pointer-events-none"
          viewBox="0 0 1200 720"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={topoGradId} x1="0" y1="0" x2="1200" y2="720" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="35%" stopColor="#EC4899" />
              <stop offset="70%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <path className="topo-path" d="M-40 120 Q 280 20, 620 135 T 1260 100" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.5" />
          <path className="topo-path" d="M-40 220 Q 320 110, 650 230 T 1260 190" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.0" />
          <path className="topo-path" d="M-40 325 Q 300 220, 640 330 T 1260 285" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.4" />
          <path className="topo-path" d="M-40 430 Q 260 320, 610 440 T 1260 400" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.0" />
          <path className="topo-path" d="M-40 535 Q 340 435, 680 545 T 1260 510" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.5" />
          <path className="topo-path" d="M-40 640 Q 290 540, 620 650 T 1260 615" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="0.9" />
        </svg>

        <div className="pointer-events-none absolute -left-24 top-1/5 w-[360px] h-[360px] rounded-full bg-[#F43F5E]/18 blur-[120px]" />
        <div className="pointer-events-none absolute left-1/3 top-0 w-[340px] h-[340px] rounded-full bg-[#3B82F6]/16 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 w-[380px] h-[380px] rounded-full bg-[#10B981]/18 blur-[120px]" />

        <div className="relative z-10 max-w-[960px] mx-auto px-5 text-center">
          <p className="text-xs font-semibold tracking-[0.12em] text-sky-300 mb-4">
            {t.heroBadge}
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-[-0.025em] text-balance text-white">
            {t.heroTitleStart}
            <span className="aurora-gradient-text">{t.heroTitleHighlight}</span>
            {t.heroTitleEnd}
          </h1>

          <p className="max-w-[690px] mx-auto mt-5 text-[15px] md:text-lg text-slate-300 leading-relaxed">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onStartExam100}
              className="btn-aurora-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl text-base whitespace-nowrap cursor-pointer"
            >
              <span>{t.ctaStart}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0C1224]/75 text-slate-100 hover:border-emerald-400/55 transition-colors cursor-pointer"
            >
              {t.dailyTicketsBtn}
            </button>
          </div>

          <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num tracking-tight text-2xl sm:text-3xl font-bold aurora-gradient-text">
                {approvedCount.toLocaleString('en-US')}
              </div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statApproved}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num text-2xl sm:text-3xl font-bold text-sky-300">100</div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statTickets}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num text-2xl sm:text-3xl font-bold text-emerald-300">24</div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statSubjects}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num tracking-tight text-2xl sm:text-3xl font-bold text-pink-300">
                {pendingCount}
              </div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statPending}</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.howTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[680px]">{t.howDesc}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => (
            <div
              key={s.num}
              className="glass-surface rounded-2xl p-5 transition-colors hover:border-sky-400/35"
            >
              <div className={`text-xs font-semibold font-mono-num ${s.color}`}>
                {s.num} · {s.label}
              </div>
              <h3 className="text-base font-bold text-white mt-2.5 mb-2">{s.title}</h3>
              <p className="text-[13.5px] text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Daily 10 Banner */}
      <section className="max-w-[1240px] mx-auto px-5 py-6">
        <div className="glass-surface aurora-border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold text-pink-300">{t.dailyBadge}</div>
            <h3 className="text-xl md:text-2xl font-bold text-white mt-1.5">{t.dailyTitle}</h3>
            <p className="text-sm text-slate-400 mt-1.5 max-w-[580px]">{t.dailyDesc}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={onStartDaily10}
              className="btn-aurora-primary px-5 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-pointer"
            >
              {t.dailyStart}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0C1224]/70 text-slate-100 hover:border-sky-400/55 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.dailyTicketsBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Ticket & Exam Format Blueprints */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.formatsTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[740px]">{t.formatsDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between border border-rose-500/25">
            <div>
              <div className="text-xs font-semibold text-rose-300">{t.fmt100Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt100Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt100Desc}</p>
            </div>
            <button
              type="button"
              onClick={onStartExam100}
              className="w-fit btn-aurora-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              {t.ctaStart}
            </button>
          </div>

          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between border border-sky-400/25">
            <div>
              <div className="text-xs font-semibold text-sky-300">{t.fmt50Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt50Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt50Desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0C1224]/70 text-slate-100 hover:border-sky-400/55 transition-colors cursor-pointer"
            >
              {t.openFormat}
            </button>
          </div>

          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between border border-emerald-400/25">
            <div>
              <div className="text-xs font-semibold text-emerald-300">{t.fmt25Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt25Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt25Desc}</p>
            </div>
            <button
              type="button"
              onClick={onStartTicket1}
              className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
            >
              {t.start25}
            </button>
          </div>
        </div>
      </section>

      {/* 24 Subjects Showcase Grid */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">{t.subjectsShowcaseTitle}</h2>
            <p className="text-sm text-slate-400 mt-1.5">{t.subjectsShowcaseDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('topics')}
            className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0C1224]/70 text-sky-300 hover:border-sky-400/55 cursor-pointer"
          >
            {t.viewAllSubjects} →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ALL_TOPICS.map((subj, idx) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => onPracticeTopic(subj.id)}
              className="glass-surface rounded-xl p-3.5 text-left hover:border-sky-400/45 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
                <span style={{ color: SECTIONS[subj.section].color }} className="font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-slate-500 group-hover:text-sky-300 transition-colors">→</span>
              </div>
              <div className="text-[13px] font-bold text-white leading-snug">
                {localizeText(subj.id, lang)}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Preparation Tips */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.tipsTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5">{t.tipsDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tips.map((tip) => {
            const Icon = tip.icon;
            return (
              <div key={tip.title} className="glass-surface rounded-2xl p-6">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${tip.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{tip.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{tip.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">{t.faqTitle}</h2>
        <div className="space-y-3 max-w-[860px]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="glass-surface rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-white">
                    {localizeText(item.q, lang)}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-sky-300 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed border-t border-white/[0.06] pt-3">
                    {localizeText(item.a, lang)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Partners & Open Educational Sources */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.partnersTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[680px]">{t.partnersDesc}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PARTNERS.map((p, idx) => {
            const accent = ['text-rose-300 border-rose-400/35', 'text-pink-300 border-pink-400/35', 'text-sky-300 border-sky-400/35', 'text-emerald-300 border-emerald-400/35', 'text-blue-300 border-blue-400/35', 'text-rose-300 border-emerald-400/35'][idx % 6];
            return (
              <div
                key={p.abbr}
                className="glass-surface rounded-2xl p-5 flex items-start gap-4 hover:border-sky-400/35 transition-colors"
              >
                <div className={`w-12 h-12 rounded-xl bg-[#0C1224] border flex items-center justify-center shrink-0 ${accent}`}>
                  <span className="font-mono-num text-xs font-bold">{p.abbr}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{localizeText(p.name, lang)}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {localizeText(p.desc, lang)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
