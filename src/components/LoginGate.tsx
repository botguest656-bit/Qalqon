import { Eye, EyeOff, KeyRound, Loader2, LogIn, UserRound } from 'lucide-react';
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
}

const LANG_OPTS: { code: LangCode; label: string }[] = [
  { code: 'uz-latn', label: 'ŌZ' },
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-5 relative overflow-hidden">
      {/* Subtle aurora backdrop matching app shell */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 w-[460px] h-[460px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.65), transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-44 -right-40 w-[480px] h-[480px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.65), transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-[420px]">
        {/* Compact top header: brand + language switch */}
        <div className="flex items-center justify-between mb-6 px-1">
          <div className="flex items-center gap-3">
            <TsLogo size={42} />
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-[0.08em] text-gradient-aurora">
                QALQON
              </div>
              <div className="text-[11px] text-slate-400">{t.brandSub}</div>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-xl border border-white/10 bg-[#0b1224]/80"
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
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Single centered Login + Parol card */}
        <div className="glass-surface rounded-3xl p-7 sm:p-8 border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
          <h1 className="text-2xl font-bold text-white tracking-tight mb-6">{title}</h1>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                {loginLabel}
              </span>
              <div className="relative">
                <UserRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20 font-mono-num"
                />
              </div>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                {passwordLabel}
              </span>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={passwordPlaceholder}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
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
              className="btn-aurora-primary w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{submitLabel}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
