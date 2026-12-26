import { AlertTriangle, CheckCircle2, FileText, Lock, ShieldAlert, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { localizeText } from '../data/i18n';
import { LEGAL_META, OWNER_EMAIL } from '../data/seed';
import type { LangCode } from '../types/qalqon';

interface LegalViewProps {
  lang: LangCode;
  onResetLocalData: () => void;
  onGoHome: () => void;
}

export function LegalView({ lang, onResetLocalData, onGoHome }: LegalViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <section className="max-w-[960px] mx-auto px-5 py-10 pb-16 animate-fade-up space-y-6">
      <div className="qalqon-card p-6 md:p-8 aurora-border">
        <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D4A843] mb-2">
          {localizeText("Xavfsizlik va huquqiy aniqlik", lang)}
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#F5F2EB] mb-3">
          {localizeText("Platforma maqomi, manbalar va maxfiylik", lang)}
        </h1>
        <p className="text-sm text-[#A9B5AE] leading-relaxed">
          {localizeText(LEGAL_META.disclaimer, lang)}
        </p>
        <div className="mt-4 text-xs text-[#D6C7A9] font-mono-num">
          {localizeText(`Oxirgi yangilanish sanasi: ${LEGAL_META.updatedAt}`, lang)}
        </div>
      </div>

      {/* Strict Military Secrecy Warning */}
      <div className="qalqon-warning p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#D4A843] shrink-0 mt-0.5" />
        <div>
          <h2 className="text-sm font-bold text-[#F5F2EB] mb-1">
            {localizeText("Maxfiy harbiy ma'lumotlarni yubormang!", lang)}
          </h2>
          <p className="text-xs text-[#F3DFB0]/90 leading-relaxed">
            {localizeText(LEGAL_META.secretWarning, lang)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="qalqon-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#D4A843] font-semibold text-sm">
            <FileText className="w-4 h-4" />
            {localizeText("Axborot manbalari", lang)}
          </div>
          <p className="text-xs text-[#A9B5AE] leading-relaxed">
            {localizeText(
              "Savollar va ensiklopediya maqolalari quyidagi ochiq rasmiy hujjatlarga asoslanadi (ushbu sayt rasmiy davlat organi emas):",
              lang
            )}
          </p>
          <ul className="text-xs text-[#A9B5AE] space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>
              <a
                href="https://lex.uz/mact/-4723315"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4A843] hover:underline"
              >
                PQ-3215 (31.01.2020)
              </a>{' '}
              — {localizeText("tavsiyanoma testi formati (100 savol, 110 ball, 3 soat).", lang)}
            </li>
            <li>
              <a
                href="https://lex.uz/docs/6451070"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4A843] hover:underline"
              >
                Oʻzbekiston Respublikasi Konstitutsiyasi (2023)
              </a>{' '}
              — {localizeText("155 modda, 6 boʻlim.", lang)}
            </li>
            <li>
              {localizeText("PF-23 (14.02.2025) — yangi tahrirdagi Umumharbiy nizomlar; 436-II Qonuni (12.12.2002) — umumiy harbiy majburiyat; PQ-134 (07.04.2026) — muddatli xizmatchilar imtiyozlari.", lang)}
            </li>
          </ul>
        </div>

        <div className="qalqon-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#49A57D] font-semibold text-sm">
            <Lock className="w-4 h-4" />
            {localizeText("Shaxsiy ma'lumotlar nima uchun kerak?", lang)}
          </div>
          <p className="text-xs text-[#A9B5AE] leading-relaxed">
            {localizeText(
              "Foydalanuvchi natijalari, xatolar daftari va takrorlash jadvali faqat qurilmaning oʻzida (localStorage) saqlanadi. Avtorizatsiya tokenlari hech qachon localStorageʼda saqlanmaydi. Ism oʻrniga taxallus (nickname) ishlatish mumkin.",
              lang
            )}
          </p>
        </div>

        <div className="qalqon-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#D6C7A9] font-semibold text-sm">
            <AlertTriangle className="w-4 h-4" />
            {localizeText("Xato topsangiz qayerga murojaat qilasiz?", lang)}
          </div>
          <p className="text-xs text-[#A9B5AE] leading-relaxed">
            {localizeText(
              "Test paytida har bir savoldagi «Savolda xato bor» tugmasi orqali yoki quyidagi elektron pochtaga yozishingiz mumkin:",
              lang
            )}
          </p>
          <a
            href={`mailto:${OWNER_EMAIL}`}
            className="inline-block font-mono-num text-xs text-[#D4A843] hover:underline"
          >
            {OWNER_EMAIL}
          </a>
        </div>

        <div className="qalqon-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#D15C54] font-semibold text-sm">
            <Trash2 className="w-4 h-4" />
            {localizeText("Oʻz ma'lumotlaringizni oʻchirish", lang)}
          </div>
          <p className="text-xs text-[#A9B5AE] leading-relaxed">
            {localizeText(
              "Qurilmada saqlangan barcha test tarixi, xatolar, eslatmalar va XP natijalarini bir tugma bilan butunlay oʻchirishingiz mumkin.",
              lang
            )}
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#D15C54]/50 bg-[#D15C54]/12 text-[#F5F2EB] hover:bg-[#D15C54]/22 cursor-pointer"
            >
              {localizeText("Ma'lumotlarni oʻchirish", lang)}
            </button>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  onResetLocalData();
                  setConfirmDelete(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#D15C54] text-white hover:brightness-110 cursor-pointer"
              >
                {localizeText("Ha, hammasini oʻchir", lang)}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold btn-sand-secondary cursor-pointer"
              >
                {localizeText("Bekor qilish", lang)}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
        <div className="flex items-center gap-2 text-xs text-[#49A57D]">
          <CheckCircle2 className="w-4 h-4" />
          <span>{localizeText("Barcha kiruvchi maydonlar tekshiriladi · admin huquqlari faqat vakolatli shaxsda", lang)}</span>
        </div>
        <button
          type="button"
          onClick={onGoHome}
          className="px-4 py-2 rounded-xl text-xs font-semibold btn-sand-secondary cursor-pointer"
        >
          {localizeText("Bosh sahifaga qaytish", lang)}
        </button>
      </div>
    </section>
  );
}
