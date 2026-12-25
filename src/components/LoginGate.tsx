import { Lock, LogOut, Mail, Send, ShieldCheck } from 'lucide-react';
import { useId, useState } from 'react';
import type { FullTranslations } from '../data/i18n';
import { OWNER_EMAIL } from '../firebase/config';
import type { LangCode } from '../types/qalqon';
import { TsLogo } from './TsLogo';

interface LoginGateProps {
  t: FullTranslations;
  lang: LangCode;
  mode: 'unauthenticated' | 'pending';
  signedInEmail?: string | null;
  authLoading: boolean;
  authError: string | null;
  onLangChange: (lang: LangCode) => void;
  onSignInGoogle: () => void;
  onSignInFacebook: () => void;
  onSignInMicrosoft: () => void;
  onSignOut: () => void;
  onSubmitAccessRequest: (payload: {
    fullName: string;
    email: string;
    unit: string;
    message: string;
  }) => Promise<boolean>;
}

const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'uz-latn', label: 'ÖZ' },
  { code: 'uz-cyrl', label: 'ЎЗ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export function LoginGate({
  t,
  lang,
  mode,
  signedInEmail,
  authLoading,
  authError,
  onLangChange,
  onSignInGoogle,
  onSignInFacebook,
  onSignInMicrosoft,
  onSignOut,
  onSubmitAccessRequest,
}: LoginGateProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `login-topo-${uid}`;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(signedInEmail ?? '');
  const [unit, setUnit] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = (signedInEmail || email).trim();
    if (trimmedName.length < 2 || !trimmedEmail.includes('@')) {
      setFormErr(
        lang === 'ru'
          ? 'Введите полное имя и корректный email.'
          : lang === 'en'
            ? 'Please enter your full name and a valid email.'
            : 'Iltimos, töliq ism-familiya va töğri email kiriting.'
      );
      return;
    }
    setFormErr(null);
    setSending(true);
    const ok = await onSubmitAccessRequest({
      fullName: trimmedName,
      email: trimmedEmail,
      unit: unit.trim(),
      message: message.trim(),
    });
    setSending(false);
    if (ok) {
      setSent(true);
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#070B14] text-slate-100 flex flex-col">
      {/* Subtle animated topographic backdrop */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.14] pointer-events-none"
        viewBox="0 0 1200 760"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1200" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#65A377" />
            <stop offset="50%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#E8C56E" />
          </linearGradient>
        </defs>
        <path className="topo-path" d="M-40 130 Q 280 20, 620 140 T 1260 110" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.4" />
        <path className="topo-path" d="M-40 270 Q 320 160, 650 280 T 1260 240" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.0" />
        <path className="topo-path" d="M-40 420 Q 300 310, 640 430 T 1260 390" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.4" />
        <path className="topo-path" d="M-40 570 Q 260 460, 610 580 T 1260 540" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.0" />
        <path className="topo-path" d="M-40 700 Q 340 600, 680 710 T 1260 680" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.2" />
      </svg>
      <div className="pointer-events-none absolute -left-24 top-10 w-[340px] h-[340px] rounded-full bg-[#4A7C59]/22 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 w-[380px] h-[380px] rounded-full bg-[#D4A843]/15 blur-[120px]" />

      {/* Top minimal bar */}
      <header className="relative z-10 border-b border-white/[0.08] bg-[#070B14]/70 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <TsLogo size={36} />
            <span className="text-lg font-extrabold tracking-[0.14em] text-white">QALQON</span>
          </div>

          <div
            className="inline-flex items-center bg-[#0F1B2D]/85 border border-white/10 rounded-lg p-0.5 gap-0.5"
            role="group"
            aria-label="Language switcher"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLangChange(opt.code)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === opt.code
                    ? 'bg-[#D4A843]/22 text-[#E8C56E]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Login Gate */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left: Brand & Sign-in providers */}
          <div className="glass-surface rounded-3xl p-7 sm:p-9 flex flex-col justify-between border border-white/12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[#E8C56E] mb-4">
                <Lock className="w-3.5 h-3.5" />
                <span>{t.loginBadge}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-3">
                {mode === 'pending' ? t.pendingAccessTitle : t.loginTitle}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed mb-7">
                {mode === 'pending' ? t.pendingAccessDesc : t.loginSubtitle}
              </p>

              {mode === 'pending' ? (
                <div className="space-y-4">
                  <div className="rounded-xl p-4 border border-amber-500/40 bg-amber-500/10 text-sm">
                    <div className="text-xs text-amber-300 font-semibold mb-1">
                      {signedInEmail}
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {t.loginRestrictedNote}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/70 text-slate-100 hover:border-[#E8C56E]/55 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.signOut}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Google Sign-In */}
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignInGoogle}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>{t.loginWithGoogle}</span>
                  </button>

                  {/* Facebook Sign-In */}
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignInFacebook}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold bg-[#1877F2]/90 hover:bg-[#1877F2] text-white disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
                    </svg>
                    <span>{t.loginWithFacebook}</span>
                  </button>

                  {/* Microsoft 365 Sign-In */}
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignInMicrosoft}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold border border-white/15 bg-[#0F1B2D]/85 hover:border-[#60A5FA]/60 text-white disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#F25022" d="M1 1h10v10H1z" />
                      <path fill="#7FBA00" d="M13 1h10v10H13z" />
                      <path fill="#00A4EF" d="M1 13h10v10H1z" />
                      <path fill="#FFB900" d="M13 13h10v10H13z" />
                    </svg>
                    <span>{t.loginWithMicrosoft}</span>
                  </button>
                </div>
              )}

              {authError && (
                <div className="mt-4 p-3 rounded-xl border border-red-500/40 bg-red-500/12 text-xs text-red-200 leading-relaxed">
                  {authError}
                </div>
              )}
            </div>

            <div className="mt-7 pt-5 border-t border-white/10 text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#65A377] shrink-0" />
              <span>{t.loginRestrictedNote}</span>
            </div>
          </div>

          {/* Right: Contact Platform Owner to Register */}
          <div className="glass-surface rounded-3xl p-7 sm:p-9 border border-[#E8C56E]/25 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-[#E8C56E] mb-2">
                {t.loginDivider.toUpperCase()}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
                {t.contactOwnerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-5">
                {t.contactOwnerDesc}
              </p>

              {sent ? (
                <div className="rounded-2xl p-5 border border-emerald-500/40 bg-emerald-500/10 text-sm text-emerald-100">
                  {t.reqSent}
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-3">
                  <div>
                    <label className="sr-only" htmlFor="req-name">{t.reqFullName}</label>
                    <input
                      id="req-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.reqFullName}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/80 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor="req-email">{t.reqEmail}</label>
                    <input
                      id="req-email"
                      type="email"
                      value={signedInEmail ?? email}
                      readOnly={Boolean(signedInEmail)}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.reqEmail}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/80 text-sm text-slate-100 placeholder:text-slate-500 read-only:opacity-75"
                    />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor="req-unit">{t.reqUnit}</label>
                    <input
                      id="req-unit"
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder={t.reqUnit}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/80 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor="req-msg">{t.reqMessage}</label>
                    <textarea
                      id="req-msg"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.reqMessage}
                      className="w-full min-h-[78px] px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/80 text-sm text-slate-100 placeholder:text-slate-500 resize-y"
                    />
                  </div>
                  {formErr && <p className="text-xs text-red-400">{formErr}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full btn-gold-primary inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.reqSubmit}</span>
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-400">
              <span>{t.ownerDirectContact}</span>
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="inline-flex items-center gap-1.5 font-mono-num text-[#E8C56E] hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{OWNER_EMAIL}</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.08] py-4 px-5 text-center text-xs text-slate-500">
        {t.footerCopyright}
      </footer>
    </div>
  );
}
