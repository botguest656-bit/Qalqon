import { ArrowRight, BookOpen, ChevronDown, Shield, Target, Trophy } from 'lucide-react';
import { useId, useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import { ALL_TOPICS, FAQ_ITEMS, PARTNERS, SECTIONS } from '../data/seed';
import type { LangCode, PageId } from '../types/qalqon';

interface HomeViewProps {
  t: FullTranslations;
  lang: LangCode;
  approvedCount: number;
  pendingCount: number;
  onStartQuickExam: () => void;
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
  onStartQuickExam,
  onStartDaily10,
  onStartTicket1,
  onNavigate,
  onPracticeTopic,
}: HomeViewProps) {
  const uid = useId().replace(/:/g, '');
  const topoGradId = `topo-grad-${uid}`;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const steps = [
    { num: '01', label: t.step1Label, title: t.step1Title, desc: t.step1Desc },
    { num: '02', label: t.step2Label, title: t.step2Title, desc: t.step2Desc },
    { num: '03', label: t.step3Label, title: t.step3Title, desc: t.step3Desc },
    { num: '04', label: t.step4Label, title: t.step4Title, desc: t.step4Desc },
  ];

  const tips = [
    {
      icon: Target,
      title: localizeText('Kunlik 4×25 rejim', lang),
      desc: localizeText(
        '100 talik katta bilet oʼrniga kuniga 1–2 ta 25 talik qismni yeçiş xotirani 2 baravar tez mustahkamlaydi.',
        lang
      ),
    },
    {
      icon: BookOpen,
      title: localizeText('Yagona faktga eʼtibor', lang),
      desc: localizeText(
        'Har bir qurolning kalibri, massasi va uzoqligini alohida-alohida yodlang — fleşkartalar buni osonlaştiradi.',
        lang
      ),
    },
    {
      icon: Trophy,
      title: localizeText('Xatolar ustida işlaş', lang),
      desc: localizeText(
        'Real imtihonda 90%+ natija uçun “Xatolar daftari”dagi savollarni kamida 3 marta qayta töğri yeçing.',
        lang
      ),
    },
  ];

  return (
    <div className="animate-fade-up pb-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-10 sm:py-16 md:py-22">
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.16] pointer-events-none"
          viewBox="0 0 1200 720"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={topoGradId} x1="0" y1="0" x2="1200" y2="720" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#65A377" />
              <stop offset="50%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#E8C56E" />
            </linearGradient>
          </defs>
          <path className="topo-path" d="M-40 120 Q 280 20, 620 135 T 1260 100" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.5" />
          <path className="topo-path" d="M-40 220 Q 320 110, 650 230 T 1260 190" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.0" />
          <path className="topo-path" d="M-40 325 Q 300 220, 640 330 T 1260 285" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.4" />
          <path className="topo-path" d="M-40 430 Q 260 320, 610 440 T 1260 400" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.0" />
          <path className="topo-path" d="M-40 535 Q 340 435, 680 545 T 1260 510" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="1.5" />
          <path className="topo-path" d="M-40 640 Q 290 540, 620 650 T 1260 615" fill="none" stroke={`url(#${topoGradId})`} strokeWidth="0.9" />
        </svg>

        <div className="pointer-events-none absolute -left-24 top-1/5 w-[340px] h-[340px] rounded-full bg-[#4A7C59]/25 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 w-[380px] h-[380px] rounded-full bg-[#D4A843]/16 blur-[110px]" />

        <div className="relative z-10 max-w-[960px] mx-auto px-5 text-center">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#E8C56E] mb-4">
            {t.heroBadge}
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-[-0.025em] text-balance text-white">
            {t.heroTitleStart}
            <span className="gold-gradient-text">{t.heroTitleHighlight}</span>
            {t.heroTitleEnd}
          </h1>

          <p className="max-w-[680px] mx-auto mt-5 text-[15px] md:text-lg text-slate-300 leading-relaxed">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onStartQuickExam}
              className="btn-gold-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl text-base whitespace-nowrap cursor-pointer"
            >
              <span>{t.ctaStart}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/70 text-slate-100 hover:border-[#E8C56E]/55 transition-colors cursor-pointer"
            >
              {t.dailyTicketsBtn}
            </button>
          </div>

          <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num tracking-tight text-2xl sm:text-3xl font-bold text-white">
                {approvedCount.toLocaleString('en-US')}
              </div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statApproved}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num text-2xl sm:text-3xl font-bold text-white">100</div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statTickets}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num text-2xl sm:text-3xl font-bold text-[#65A377]">24</div>
              <div className="text-xs text-slate-400 mt-1.5 font-medium">{t.statSubjects}</div>
            </div>
            <div className="glass-surface rounded-2xl p-4 sm:p-5 text-center transition-transform duration-200 hover:-translate-y-1">
              <div className="font-mono-num tracking-tight text-2xl sm:text-3xl font-bold text-[#E8C56E]">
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
              className="glass-surface rounded-2xl p-5 transition-colors hover:border-[#60A5FA]/35"
            >
              <div className="text-xs font-semibold text-[#E8C56E] font-mono-num">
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
        <div className="glass-surface rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#E8C56E]/30">
          <div>
            <div className="text-xs font-semibold text-[#E8C56E]">{t.dailyBadge}</div>
            <h3 className="text-xl md:text-2xl font-bold text-white mt-1.5">{t.dailyTitle}</h3>
            <p className="text-sm text-slate-400 mt-1.5 max-w-[580px]">{t.dailyDesc}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={onStartDaily10}
              className="btn-gold-primary px-5 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-pointer"
            >
              {t.dailyStart}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.dailyTicketsBtn}
            </button>
          </div>
        </div>
      </section>

      {/* 100 Tickets Format Blueprints */}
      <section className="max-w-[1240px] mx-auto px-5 py-10">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.formatsTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[740px]">{t.formatsDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#E8C56E]">{t.fmt100Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt100Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt100Desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 transition-colors cursor-pointer"
            >
              {t.openFormat}
            </button>
          </div>

          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#60A5FA]">{t.fmt50Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt50Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt50Desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-100 hover:border-[#E8C56E]/55 transition-colors cursor-pointer"
            >
              {t.openFormat}
            </button>
          </div>

          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between border border-[#65A377]/30">
            <div>
              <div className="text-xs font-semibold text-[#86EFAC]">{t.fmt25Sub}</div>
              <h3 className="text-2xl font-bold text-white mt-2 font-mono-num">{t.fmt25Title}</h3>
              <p className="text-[13px] text-slate-400 mt-2 mb-5">{t.fmt25Desc}</p>
            </div>
            <button
              type="button"
              onClick={onStartTicket1}
              className="w-fit btn-gold-primary px-4 py-2 rounded-lg text-xs cursor-pointer"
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
            className="w-fit px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-[#E8C56E] hover:border-[#E8C56E]/55 cursor-pointer"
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
              className="glass-surface rounded-xl p-3.5 text-left hover:border-[#E8C56E]/45 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
                <span style={{ color: SECTIONS[subj.section].color }} className="font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-slate-500 group-hover:text-[#E8C56E] transition-colors">→</span>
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
                <div className="w-10 h-10 rounded-xl bg-[#D4A843]/15 border border-[#E8C56E]/30 flex items-center justify-center text-[#E8C56E] mb-4">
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
                    className={`w-4 h-4 text-[#E8C56E] shrink-0 transition-transform ${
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
          {PARTNERS.map((p) => (
            <div
              key={p.abbr}
              className="glass-surface rounded-2xl p-5 flex items-start gap-4 hover:border-[#60A5FA]/35 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-[#0F1B2D] border border-[#E8C56E]/35 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-[#65A377] mr-0.5 hidden" />
                <span className="font-mono-num text-xs font-bold text-[#E8C56E]">{p.abbr}</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{localizeText(p.name, lang)}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {localizeText(p.desc, lang)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
