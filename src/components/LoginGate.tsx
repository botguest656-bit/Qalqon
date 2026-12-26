import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogIn, UserRound } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import type { LangCode } from '../types/qalqon';
import { TsLogo } from './TsLogo';

interface LoginGateProps {
  t: FullTranslations;
  lang: LangCode;
  authLoading: boolean;
  authError: string | null;
  onLangChange: (lang: LangCode) => void;
  onSignIn: (login: string, password: string) => Promise<void>;
  onBack?: () => void;
}

const LANG_OPTS: { code: LangCode; label: string }[] = [
  { code: 'uz-latn', label: 'OʻZ' },
  { code: 'uz-cyrl', label: 'ЎЗ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export function LoginGate({
  t,
  lang,
  authLoading,
  authError,
  onLangChange,
  onSignIn,
  onBack,
}: LoginGateProps) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login.trim() || !password) return;
    await onSignIn(login.trim(), password);
  };

  const title = localizeText(
    lang === 'ru'
      ? 'Вход в систему'
      : lang === 'en'
        ? 'Sign in'
        : 'Tizimga kirish',
    lang
  );
  const loginLabel = localizeText(
    lang === 'ru' ? 'Логин' : lang === 'en' ? 'Login' : 'Login',
    lang
  );
  const passwordLabel = localizeText(
    lang === 'ru' ? 'Пароль' : lang === 'en' ? 'Password' : 'Parol',
    lang
  );
  const submitLabel = localizeText(
    lang === 'ru' ? 'Войти' : lang === 'en' ? 'Sign in' : 'Tizimga kirish',
    lang
  );
  const loginPlaceholder = localizeText(
    lang === 'ru'
      ? 'Введите логин'
      : lang === 'en'
        ? 'Enter login'
        : 'Loginingizni kiriting',
    lang
  );
  const passwordPlaceholder = localizeText(
    lang === 'ru'
      ? 'Введите пароль'
      : lang === 'en'
        ? 'Enter password'
        : 'Parolingizni kiriting',
    lang
  );

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-5 relative overflow-hidden bg-[#07100D]">
      <div
        className="pointer-events-none absolute -top-40 -left-40 w-[440px] h-[440px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(212,168,67,0.38), transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-44 -right-40 w-[460px] h-[460px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(73,165,125,0.45), transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Compact top header: brand + language switch */}
        <div className="flex items-center justify-between mb-6 px-1">
          <div className="flex items-center gap-3">
            <TsLogo size={42} />
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-[0.12em] text-[#E7C46A]">
                QALQON
              </div>
              <div className="text-[11px] text-[#A8B6AD]">{t.brandSub}</div>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-xl border border-white/10 bg-[#0C1914]/90"
            role="group"
            aria-label="Language"
          >
            {LANG_OPTS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLangChange(opt.code)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === opt.code
                    ? 'bg-[#D4A843]/22 text-[#E7C46A] border border-[#D4A843]/45'
                    : 'text-[#A8B6AD] hover:text-[#F5F2EB] border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Single centered Login + Parol card */}
        <div className="qalqon-card rounded-3xl p-7 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between gap-2 mb-6">
            <h1 className="text-2xl font-bold text-[#F5F2EB] tracking-tight">{title}</h1>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6C7A9] hover:text-[#F5F2EB] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{localizeText('Bosh sahifa', lang)}</span>
              </button>
            )}
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#D6C7A9] mb-1.5">
                {loginLabel}
              </span>
              <div className="relative">
                <UserRound className="w-4 h-4 text-[#A8B6AD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  name="login"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder={loginPlaceholder}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/15 bg-[#07100D]/90 text-sm text-[#F5F2EB] placeholder:text-[#6D7C74] outline-none focus:border-[#D4A843] focus:ring-2 focus:ring-[#D4A843]/20 font-mono-num"
                />
              </div>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#D6C7A9] mb-1.5">
                {passwordLabel}
              </span>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#A8B6AD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={passwordPlaceholder}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-white/15 bg-[#07100D]/90 text-sm text-[#F5F2EB] placeholder:text-[#6D7C74] outline-none focus:border-[#D4A843] focus:ring-2 focus:ring-[#D4A843]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8B6AD] hover:text-[#F5F2EB] p-1 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {localizeText(authError, lang)}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-gold-primary w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{submitLabel}</span>
            </button>
          </form>

          <p className="text-[11px] text-[#8E9E95] mt-5 text-center leading-relaxed">
            {localizeText(
              'Diagnostika va ensiklopediyadan roʻyxatdan oʻtmasdan ham foydalanish mumkin.',
              lang
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
