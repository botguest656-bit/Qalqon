import { LogIn, LogOut, Menu, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import type { LangCode, PageId, UserRole } from '../types/qalqon';
import { TsLogo } from './TsLogo';

interface NavbarProps {
  activePage: PageId;
  t: FullTranslations;
  lang: LangCode;
  effectiveRole: UserRole;
  isRealOwner: boolean;
  isAuthenticated?: boolean;
  userEmail?: string;
  onNavigate: (page: PageId) => void;
  onLangChange: (lang: LangCode) => void;
  onPreviewRoleChange: (role: UserRole) => void;
  onStartExam: () => void;
  onSignOut: () => void;
  onOpenLogin?: () => void;
}

const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'uz-latn', label: 'OʻZ' },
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
  isAuthenticated = false,
  userEmail = '',
  onNavigate,
  onLangChange,
  onPreviewRoleChange,
  onStartExam,
  onSignOut,
  onOpenLogin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const canSeeAdmin = isAuthenticated && (isRealOwner || effectiveRole === 'ADMIN');

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'topics', label: t.navTopics },
    { id: 'tickets', label: t.navTickets },
    { id: 'exam', label: t.navExam },
    { id: 'encyclopedia', label: t.navEnc },
    { id: 'study', label: t.navStudy },
    { id: 'dashboard', label: t.navDash },
    { id: 'legal', label: localizeText('Huquqiy', lang) },
    ...(canSeeAdmin ? [{ id: 'admin' as PageId, label: t.navAdmin }] : []),
  ];

  const handleNav = (id: PageId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#07100D]/92 backdrop-blur-xl border-b border-[#D4A843]/18 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group cursor-pointer"
          >
            <TsLogo size={36} className="transition-transform duration-200 group-hover:scale-105" />
            <span className="text-lg font-extrabold tracking-[0.14em] text-[#E7C46A]">
              QALQON
            </span>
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
                    isActive ? 'text-[#F5F2EB]' : 'text-[#A8B6AD] hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] bg-[#D4A843] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onStartExam}
              className="btn-gold-primary px-3.5 sm:px-4 py-2 rounded-lg text-[12.5px] sm:text-[13px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {localizeText('100 savol', lang)}
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? localizeText('Menyuni yopish', lang) : localizeText('Menyuni ochish', lang)}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-[#D4A843]/25 bg-[#0C1914]/90 text-[#F5F2EB] hover:border-[#D4A843] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D4A843]/15 bg-[#07100D]/98 px-4 py-4">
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
                        ? 'bg-[#D4A843]/20 text-[#F5F2EB] border border-[#D4A843]/55'
                        : 'text-[#C8D1CA] bg-[#0C1914]/80 border border-white/10 hover:text-[#F5F2EB]'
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
      <div className="border-b border-white/[0.06] bg-[#07100D]/75 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-5 py-2 flex items-center justify-between gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2.5 text-[#A8B6AD] font-medium whitespace-nowrap">
            <ShieldAlert className="w-3.5 h-3.5 text-[#D4A843]" />
            <span>{localizeText('Mustaqil oʻquv platformasi · Rasmiy davlat organi emas', lang)}</span>
            {isAuthenticated && userEmail && (
              <>
                <span className="text-[#4E5E55]">·</span>
                <span className="font-mono-num text-[11px] text-[#D6C7A9]">{userEmail}</span>
              </>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto flex-wrap">
            <div
              className="inline-flex items-center bg-[#0C1914]/90 border border-white/10 rounded-lg p-0.5 gap-0.5"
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
                      ? 'bg-[#D4A843]/22 text-[#E7C46A] border border-[#D4A843]/45'
                      : 'text-[#A8B6AD] hover:text-[#F5F2EB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isAuthenticated && isRealOwner && (
              <label className="inline-flex items-center gap-2 text-[#A8B6AD]">
                <span className="sr-only">{t.roleLabel}</span>
                <select
                  aria-label={t.roleLabel}
                  value={effectiveRole}
                  onChange={(e) => onPreviewRoleChange(e.target.value as UserRole)}
                  className="bg-[#0C1914] border border-[#D4A843]/40 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold text-[#E7C46A] cursor-pointer"
                >
                  <option value="OWNER">{t.roleOwner}</option>
                  <option value="ADMIN">{t.roleAdmin}</option>
                  <option value="USER">{t.roleUser}</option>
                </select>
              </label>
            )}

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/12 bg-[#0C1914]/80 text-[11px] font-semibold text-[#D6C7A9] hover:text-[#F5F2EB] hover:border-rose-400/55 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            ) : (
              onOpenLogin && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#D4A843]/45 bg-[#0C1914] text-[11px] font-semibold text-[#E7C46A] hover:bg-[#D4A843]/15 cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{localizeText('Tizimga kirish', lang)}</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
}
