import { Check, Download, RotateCcw, Shield, Trash2, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import {
  ALL_TOPICS,
  RECONCILIATION_REPORT,
  SECTION_ORDER,
} from '../data/seed';
import { OWNER_EMAIL } from '../firebase/config';
import type {
  AccessRequestRecord,
  AdminMember,
  ApprovedUserRecord,
  AuditEntry,
  LangCode,
  Question,
  QuestionStatus,
  ReportEntry,
  SectionKey,
  UserRole,
} from '../types/qalqon';
import { canAddAdmin } from '../utils/qalqonLogic';

type AdminTab = 'moderation' | 'crud' | 'roles' | 'requests' | 'reconcile' | 'audit';

interface AdminViewProps {
  t: FullTranslations;
  lang: LangCode;
  isRealOwner: boolean;
  effectiveRole: UserRole;
  pendingQuestions: Question[];
  admins: AdminMember[];
  approvedUsers: ApprovedUserRecord[];
  accessRequests: AccessRequestRecord[];
  audit: AuditEntry[];
  reports: ReportEntry[];
  onModerateQuestion: (id: string, status: QuestionStatus) => void;
  onAddQuestion: (q: {
    section: SectionKey;
    topic: string;
    text: string;
    answer: string;
    wrongOptions: string[];
    explanation: string;
  }) => void;
  onAddAdmin: (email: string, name: string) => Promise<boolean>;
  onRemoveAdmin: (email: string) => Promise<void>;
  onAddApprovedUser: (email: string, name: string, unit: string) => Promise<boolean>;
  onRemoveApprovedUser: (email: string) => Promise<void>;
  onHandleAccessRequest: (req: AccessRequestRecord, decision: 'approved' | 'rejected') => Promise<void>;
  onExportCsv: () => void;
  onExportJson: () => void;
  onResetLocalProgress: () => void;
}

export function AdminView({
  t,
  lang,
  isRealOwner,
  effectiveRole,
  pendingQuestions,
  admins,
  approvedUsers,
  accessRequests,
  audit,
  reports,
  onModerateQuestion,
  onAddQuestion,
  onAddAdmin,
  onRemoveAdmin,
  onAddApprovedUser,
  onRemoveApprovedUser,
  onHandleAccessRequest,
  onExportCsv,
  onExportJson,
  onResetLocalProgress,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('moderation');

  // CRUD form state
  const [cqSec, setCqSec] = useState<SectionKey>('COMBAT');
  const [cqTopic, setCqTopic] = useState(ALL_TOPICS[0].id);
  const [cqText, setCqText] = useState('');
  const [cqAns, setCqAns] = useState('');
  const [cqWrong, setCqWrong] = useState('');
  const [cqExp, setCqExp] = useState('');
  const [crudError, setCrudError] = useState<string | null>(null);

  // Admin add form state (strictly owner-only)
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminFormMsg, setAdminFormMsg] = useState<string | null>(null);

  // Direct approved user form state (strictly owner-only)
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserUnit, setNewUserUnit] = useState('');
  const [userFormMsg, setUserFormMsg] = useState<string | null>(null);

  const canAccess = effectiveRole === 'OWNER' || effectiveRole === 'ADMIN';

  if (!canAccess) {
    return (
      <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.adminTitle}</h2>
        </div>
        <div className="glass-surface rounded-2xl p-10 text-center max-w-xl mx-auto border border-red-500/30">
          <div className="text-xs font-bold text-red-300 uppercase tracking-[0.08em]">
            {t.adminDeniedTitle}
          </div>
          <h3 className="text-xl font-bold text-white mt-2 mb-2">
            {t.adminDeniedTitle}
          </h3>
          <p className="text-sm text-slate-400">{t.adminDeniedDesc}</p>
        </div>
      </section>
    );
  }

  const pendingReqCount = accessRequests.filter((r) => r.status === 'pending').length;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'moderation', label: `${t.adminTabMod} (${pendingQuestions.length})` },
    { id: 'crud', label: t.adminTabCrud },
    ...(isRealOwner
      ? [
          { id: 'roles' as AdminTab, label: `${t.adminTabRoles} (${admins.length})` },
          { id: 'requests' as AdminTab, label: `${t.adminTabRequests} (${pendingReqCount})` },
        ]
      : []),
    { id: 'reconcile', label: t.adminTabReconcile },
    { id: 'audit', label: t.adminTabAudit },
  ];

  const handleCrudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wrongOptions = cqWrong
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!cqText.trim() || !cqAns.trim() || wrongOptions.length < 1) {
      setCrudError(
        lang === 'ru'
          ? 'Введите вопрос, правильный ответ и минимум 1 неверный вариант.'
          : lang === 'en'
            ? 'Enter question text, correct answer, and at least 1 distractor.'
            : localizeText('Savol, töğri javob va kamida 1 xato variant kiriting.', lang)
      );
      return;
    }
    setCrudError(null);
    onAddQuestion({
      section: cqSec,
      topic: cqTopic,
      text: cqText.trim(),
      answer: cqAns.trim(),
      wrongOptions,
      explanation: cqExp.trim(),
    });
    setCqText('');
    setCqAns('');
    setCqWrong('');
    setCqExp('');
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRealOwner) return;
    if (!canAddAdmin(admins)) {
      setAdminFormMsg(localizeText('Maksimal adminlar soniga yetildi.', lang));
      return;
    }
    const email = newAdminEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setAdminFormMsg(localizeText('Töğri email manzilini kiriting.', lang));
      return;
    }
    if (email === OWNER_EMAIL) {
      setAdminFormMsg(localizeText('Bu hisob allaqaçon platforma Egasi.', lang));
      return;
    }
    const ok = await onAddAdmin(email, newAdminName.trim() || 'Admin');
    if (ok) {
      setNewAdminEmail('');
      setNewAdminName('');
      setAdminFormMsg(null);
    }
  };

  const handleApprovedUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRealOwner) return;
    const email = newUserEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setUserFormMsg(localizeText('Töğri email manzilini kiriting.', lang));
      return;
    }
    const ok = await onAddApprovedUser(email, newUserName.trim() || 'Xizmatçi', newUserUnit.trim());
    if (ok) {
      setNewUserEmail('');
      setNewUserName('');
      setNewUserUnit('');
      setUserFormMsg(null);
    }
  };

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.adminTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[680px]">{t.adminDesc}</p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E8C56E] shrink-0">
          <Shield className="w-4 h-4" />
          <span>{isRealOwner ? `${t.roleOwner} · ${OWNER_EMAIL}` : t.roleAdmin}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#D4A843]/18 border-[#E8C56E]/45 text-[#E8C56E]'
                : 'border-white/10 bg-[#0F1B2D]/50 text-slate-400 hover:text-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Moderation queue */}
      {tab === 'moderation' &&
        (pendingQuestions.length > 0 ? (
          <div className="space-y-3">
            {pendingQuestions.map((q) => (
              <div
                key={q.id}
                className="glass-surface rounded-2xl p-5 border border-amber-500/35"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs mb-2">
                  <span className="font-semibold text-amber-300 font-mono-num">
                    {localizeText(q.topic, lang)} · {Math.round(q.confidence * 100)}%
                  </span>
                  <span className="font-mono-num text-slate-400">{q.source}</span>
                </div>
                <h4 className="text-base font-bold text-white mb-1.5">
                  {localizeText(q.text, lang)}
                </h4>
                <p className="text-sm text-[#E8C56E] mb-1">
                  <strong>{localizeText(q.answer, lang)}</strong>
                </p>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  {localizeText(q.explanation, lang)}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onModerateQuestion(q.id, 'approved')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#65A377]/45 bg-[#4A7C59]/22 text-emerald-200 hover:bg-[#4A7C59]/35 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> {t.adminApprove}
                  </button>
                  <button
                    type="button"
                    onClick={() => onModerateQuestion(q.id, 'rejected')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-red-500/45 bg-red-500/15 text-red-200 hover:bg-red-500/25 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.adminReject}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-[#86EFAC]">
            {lang === 'ru'
              ? 'Очередь модерации пуста!'
              : lang === 'en'
                ? 'Moderation queue is clear!'
                : localizeText('Moderatsiya navbati böş! Barça savollar körilgan.', lang)}
          </div>
        ))}

      {/* Question CRUD */}
      {tab === 'crud' && (
        <form onSubmit={handleCrudSubmit} className="glass-surface rounded-2xl p-6 max-w-3xl">
          <h3 className="text-base font-bold text-white mb-4">{t.adminTabCrud}</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="cq-sec" className="block text-xs font-semibold text-slate-400 mb-1.5">
                {t.dashColMode}
              </label>
              <select
                id="cq-sec"
                value={cqSec}
                onChange={(e) => setCqSec(e.target.value as SectionKey)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100"
              >
                {SECTION_ORDER.map((k) => (
                  <option key={k} value={k}>
                    {t.sections[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cq-topic" className="block text-xs font-semibold text-slate-400 mb-1.5">
                {t.navTopics}
              </label>
              <select
                id="cq-topic"
                value={cqTopic}
                onChange={(e) => setCqTopic(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100"
              >
                {ALL_TOPICS.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {localizeText(topic.id, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="cq-text" className="block text-xs font-semibold text-slate-400 mb-1.5">
              {t.examQuestionLabel}
            </label>
            <input
              id="cq-text"
              type="text"
              value={cqText}
              onChange={(e) => setCqText(e.target.value)}
              placeholder="AK-74 avtomatining öqining kalibri neça mm?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="cq-ans" className="block text-xs font-semibold text-slate-400 mb-1.5">
                {t.examCorrect}
              </label>
              <input
                id="cq-ans"
                type="text"
                value={cqAns}
                onChange={(e) => setCqAns(e.target.value)}
                placeholder="5,45 mm"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>
            <div>
              <label htmlFor="cq-wrong" className="block text-xs font-semibold text-slate-400 mb-1.5">
                {t.examWrong} (,)
              </label>
              <input
                id="cq-wrong"
                type="text"
                value={cqWrong}
                onChange={(e) => setCqWrong(e.target.value)}
                placeholder="7,62 mm, 9 mm, 5,56 mm"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="cq-exp" className="block text-xs font-semibold text-slate-400 mb-1.5">
              {t.examExplanation}
            </label>
            <textarea
              id="cq-exp"
              value={cqExp}
              onChange={(e) => setCqExp(e.target.value)}
              placeholder="..."
              className="w-full min-h-[84px] px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 resize-y"
            />
          </div>

          {crudError && <p className="text-xs text-red-400 mb-3">{crudError}</p>}

          <button
            type="submit"
            className="btn-gold-primary px-5 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            {isRealOwner ? t.adminApprove : t.reqSubmit}
          </button>
        </form>
      )}

      {/* Owner-only Admins & Approved Users management */}
      {tab === 'roles' && isRealOwner && (
        <div className="space-y-6">
          {/* Admins Card (Empty by default; Owner adds freely) */}
          <div className="glass-surface rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-base font-bold text-white">{t.adminAddAdminTitle}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {t.roleOwner}: <span className="font-mono-num text-[#E8C56E]">{OWNER_EMAIL}</span>
                </p>
              </div>
              <span className="text-xs font-bold font-mono-num text-[#86EFAC]">
                Admin: {admins.length}
              </span>
            </div>

            <div className="overflow-x-auto mb-5">
              <table className="w-full text-sm border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs text-[#E8C56E] bg-[#070B14]/55">
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">{t.reqFullName}</th>
                    <th className="py-2.5 px-3">Rol</th>
                    <th className="py-2.5 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/[0.06]">
                    <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{OWNER_EMAIL}</td>
                    <td className="py-2.5 px-3 text-slate-200">{t.roleOwner}</td>
                    <td className="py-2.5 px-3 text-[#E8C56E] font-semibold text-xs">OWNER</td>
                    <td className="py-2.5 px-3 text-slate-500 text-xs">🔒</td>
                  </tr>
                  {admins.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 px-3 text-xs text-slate-400">
                        {t.adminEmptyAdmins}
                      </td>
                    </tr>
                  ) : (
                    admins.map((a) => (
                      <tr key={a.email} className="border-b border-white/[0.06] last:border-b-0">
                        <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{a.email}</td>
                        <td className="py-2.5 px-3 text-slate-200">{a.name}</td>
                        <td className="py-2.5 px-3 text-[#60A5FA] font-semibold text-xs">ADMIN</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => void onRemoveAdmin(a.email)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border border-red-500/45 bg-red-500/15 text-red-200 hover:bg-red-500/25 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> {t.adminRemove}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <form onSubmit={(e) => void handleAdminSubmit(e)} className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 w-full sm:w-64"
                />
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder={t.reqFullName}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 w-full sm:w-52"
                />
                <button
                  type="submit"
                  className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> {t.adminAddAdminTitle}
                </button>
              </div>
              {adminFormMsg && <p className="text-xs text-red-400">{adminFormMsg}</p>}
            </form>
          </div>

          {/* Approved Users Card */}
          <div className="glass-surface rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-base font-bold text-white">
                {t.roleUser} ({approvedUsers.length})
              </h3>
            </div>

            {approvedUsers.length > 0 && (
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm border-collapse min-w-[520px]">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs text-[#E8C56E] bg-[#070B14]/55">
                      <th className="py-2.5 px-3">Email</th>
                      <th className="py-2.5 px-3">{t.reqFullName}</th>
                      <th className="py-2.5 px-3">{t.reqUnit}</th>
                      <th className="py-2.5 px-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedUsers.map((u) => (
                      <tr key={u.email} className="border-b border-white/[0.06] last:border-b-0">
                        <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{u.email}</td>
                        <td className="py-2.5 px-3 text-slate-200">{u.name}</td>
                        <td className="py-2.5 px-3 text-slate-400 text-xs">{u.unit || '—'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => void onRemoveApprovedUser(u.email)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border border-red-500/45 bg-red-500/15 text-red-200 hover:bg-red-500/25 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> {t.adminRemove}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <form onSubmit={(e) => void handleApprovedUserSubmit(e)} className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@gmail.com"
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 w-full sm:w-56"
                />
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder={t.reqFullName}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 w-full sm:w-44"
                />
                <input
                  type="text"
                  value={newUserUnit}
                  onChange={(e) => setNewUserUnit(e.target.value)}
                  placeholder={t.reqUnit}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#070B14]/75 text-sm text-slate-100 placeholder:text-slate-500 w-full sm:w-44"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#65A377]/50 bg-[#4A7C59]/22 text-emerald-200 hover:bg-[#4A7C59]/35 cursor-pointer"
                >
                  + {t.adminApprove}
                </button>
              </div>
              {userFormMsg && <p className="text-xs text-red-400">{userFormMsg}</p>}
            </form>
          </div>
        </div>
      )}

      {/* Owner-only Access Requests */}
      {tab === 'requests' && isRealOwner && (
        <div className="space-y-3">
          {accessRequests.length === 0 ? (
            <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
              {lang === 'ru'
                ? 'Новых заявок на доступ нет.'
                : lang === 'en'
                  ? 'No access requests yet.'
                  : localizeText('Hozirça yangi ruxsat sörovlari yöq.', lang)}
            </div>
          ) : (
            accessRequests.map((req) => (
              <div
                key={req.id}
                className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/12"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-bold text-white">{req.fullName}</span>
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        req.status === 'approved'
                          ? 'text-emerald-300'
                          : req.status === 'rejected'
                            ? 'text-red-300'
                            : 'text-amber-300'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="font-mono-num text-xs text-[#E8C56E]">{req.email}</div>
                  {req.unit && <div className="text-xs text-slate-400 mt-1">{req.unit}</div>}
                  {req.message && <p className="text-xs text-slate-300 mt-1.5">{req.message}</p>}
                </div>

                {req.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void onHandleAccessRequest(req, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#65A377]/45 bg-[#4A7C59]/22 text-emerald-200 hover:bg-[#4A7C59]/35 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> {t.adminApprove}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onHandleAccessRequest(req, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-red-500/45 bg-red-500/15 text-red-200 hover:bg-red-500/25 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> {t.adminReject}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Reconciliation Report */}
      {tab === 'reconcile' && (
        <div className="glass-surface rounded-2xl p-5 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-bold text-white">{t.adminTabReconcile}</h3>
            </div>
            <button
              type="button"
              onClick={onExportCsv}
              className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs whitespace-nowrap cursor-pointer w-fit"
            >
              <Download className="w-3.5 h-3.5" /> {t.adminExportCsv}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-white/10 text-left text-[11px] uppercase tracking-[0.06em] text-[#E8C56E] bg-[#070B14]/55">
                  <th className="py-3 px-3">Klaster</th>
                  <th className="py-3 px-3">Variantlar</th>
                  <th className="py-3 px-3">Kanonik javob</th>
                  <th className="py-3 px-3">Daraja</th>
                  <th className="py-3 px-3">Sabab</th>
                </tr>
              </thead>
              <tbody>
                {RECONCILIATION_REPORT.map((r) => (
                  <tr
                    key={r.cluster}
                    className="border-b border-white/[0.06] last:border-b-0 hover:bg-white/[0.02]"
                  >
                    <td className="py-3 px-3 font-semibold text-white">{localizeText(r.cluster, lang)}</td>
                    <td className="py-3 px-3 text-slate-300">{localizeText(r.variants, lang)}</td>
                    <td className="py-3 px-3 text-[#86EFAC] font-medium">{localizeText(r.chosen, lang)}</td>
                    <td
                      className={`py-3 px-3 font-semibold whitespace-nowrap ${
                        r.tier === 'PENDING' ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {r.tier}
                    </td>
                    <td className="py-3 px-3 text-slate-400">{localizeText(r.reason, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Log & Backup */}
      {tab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Audit Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-left text-[#E8C56E] bg-[#070B14]/55">
                    <th className="py-2 px-2.5">{t.dashColDate}</th>
                    <th className="py-2 px-2.5">Amal</th>
                    <th className="py-2 px-2.5">Tafsilot</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.slice(0, 15).map((a, i) => (
                    <tr key={`${a.ts}-${i}`} className="border-b border-white/[0.06] last:border-b-0">
                      <td className="py-2 px-2.5 font-mono-num text-slate-400 whitespace-nowrap">
                        {a.ts}
                      </td>
                      <td className="py-2 px-2.5 text-[#60A5FA] font-semibold whitespace-nowrap">
                        {a.action}
                      </td>
                      <td className="py-2 px-2.5 text-slate-300">{a.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-4">{t.examReportError}</h3>
              <div className="divide-y divide-white/[0.07] mb-5">
                {reports.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">—</p>
                ) : (
                  reports.slice(0, 10).map((r) => (
                    <div key={r.id} className="py-2.5 text-xs flex flex-col gap-1">
                      <div className="text-slate-200">
                        <strong className="font-mono-num text-[#E8C56E]">{r.qId}:</strong> {r.reason}
                      </div>
                      <span className="text-amber-300 font-semibold">{r.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={onExportJson}
                className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> {t.adminExportJson}
              </button>
              <button
                type="button"
                onClick={onResetLocalProgress}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0F1B2D]/60 text-slate-200 hover:border-[#E8C56E]/55 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {t.adminReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
