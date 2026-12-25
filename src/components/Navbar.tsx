import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { FullTranslations } from '../data/i18n';
import type { LangCode, PageId, UserRole } from '../types/qalqon';
import { TsLogo } from './TsLogo';

interface NavbarProps {
  activePage: PageId;
  t: FullTranslations;
  lang: LangCode;
  effectiveRole: UserRole;
  isRealOwner: boolean;
  userEmail: string;
  onNavigate: (page: PageId) => void;
  onLangChange: (lang: LangCode) => void;
  onPreviewRoleChange: (role: UserRole) => void;
  onStartExam: () => void;
  onSignOut: () => void;
}

const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'uz-latn', label: 'ŌZ' },
  { code: 'uz-cyrl', label: 'ЎЗ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export function Navbar({
  activePage,
  t,
  lang,
  effectiveRole,
  isRealOwner,
  userEmail,
  onNavigate,
  onLangChange,
  onPreviewRoleChange,
  onStartExam,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const canSeeAdmin = isRealOwner || effectiveRole === 'ADMIN';

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'topics', label: t.navTopics },
    { id: 'tickets', label: t.navTickets },
    { id: 'exam', label: t.navExam },
    { id: 'encyclopedia', label: t.navEnc },
    { id: 'study', label: t.navStudy },
    { id: 'dashboard', label: t.navDash },
    ...(canSeeAdmin ? [{ id: 'admin' as PageId, label: t.navAdmin }] : []),
  ];

  const handleNav = (id: PageId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#060914]/90 backdrop-blur-xl border-b border-white/10 no-print">
        <div className="max-w-[1280px] mx-auto px-5 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group cursor-pointer"
          >
            <TsLogo size={36} className="transition-transform duration-200 group-hover:scale-105" />
            <span className="text-lg font-extrabold tracking-[0.14em] aurora-gradient-text">QALQON</span>
          </button>

          {/* Zone 2: Navigation */}
          <nav
            aria-label="Asosiy menyu"
            className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-2.5 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer relative ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] bg-gradient-to-r from-[#F43F5E] via-[#3B82F6] to-[#10B981] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA + mobile toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onStartExam}
              className="btn-aurora-primary px-4 py-2 rounded-lg text-[13px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.ctaStart}
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-white/15 bg-[#0C1224]/75 text-slate-200 hover:text-white cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#060914]/98 px-5 py-4">
            <nav aria-label="Mobil menyu" className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`px-3 py-2.5 rounded-lg text-left text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-[#F43F5E]/20 via-[#3B82F6]/20 to-[#10B981]/20 text-white border border-white/20'
                        : 'text-slate-300 bg-white/[0.03] border border-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Non-sticky workspace utility bar */}
      <div className="border-b border-white/[0.07] bg-[#060914]/55 no-print">
        <div className="max-w-[1280px] mx-auto px-5 py-2 flex items-center justify-between gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-3 text-slate-400 font-medium whitespace-nowrap">
            <span>{t.brandSub}</span>
            <span className="text-slate-600">·</span>
            <span className="font-mono-num text-[11px] text-sky-300">{userEmail}</span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto flex-wrap">
            <div
              className="inline-flex items-center bg-[#0C1224]/85 border border-white/10 rounded-lg p-0.5 gap-0.5"
              role="group"
              aria-label="Language switcher"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLangChange(opt.code)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    lang === opt.code
                      ? 'bg-gradient-to-r from-[#F43F5E]/30 via-[#3B82F6]/30 to-[#10B981]/30 text-white border border-white/15'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isRealOwner && (
              <label className="inline-flex items-center gap-2 text-slate-400">
                <span className="sr-only">{t.roleLabel}</span>
                <select
                  aria-label={t.roleLabel}
                  value={effectiveRole}
                  onChange={(e) => onPreviewRoleChange(e.target.value as UserRole)}
                  className="bg-[#0C1224]/95 border border-sky-400/35 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold text-sky-300 cursor-pointer"
                >
                  <option value="OWNER">{t.roleOwner}</option>
                  <option value="ADMIN">{t.roleAdmin}</option>
                  <option value="USER">{t.roleUser}</option>
                </select>
              </label>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/12 bg-[#0C1224]/70 text-[11px] font-semibold text-slate-300 hover:text-white hover:border-rose-400/55 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
