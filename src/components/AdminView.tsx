import { Check, Download, RotateCcw, Shield, ShieldAlert, Trash2, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { localizeText, type FullTranslations } from '../data/i18n';
import {
  ALL_RANKS,
  ALL_TOPICS,
  MAX_ADMINS,
  OFFICER_RANKS,
  OWNER_EMAIL,
  SECTION_ORDER,
} from '../data/seed';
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
import { canAddAdmin, isOfficerRank } from '../utils/qalqonLogic';

type AdminTab = 'moderation' | 'crud' | 'roles' | 'requests' | 'audit';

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
  onAddAdmin: (
    email: string,
    name: string,
    rank: string,
    unit: string,
    position: string,
    password?: string
  ) => Promise<boolean>;
  onRemoveAdmin: (email: string) => Promise<void>;
  onAddApprovedUser: (
    email: string,
    name: string,
    unit: string,
    rank: string,
    position: string,
    password?: string
  ) => Promise<boolean>;
  onRemoveApprovedUser: (email: string) => Promise<void>;
  onHandleAccessRequest: (
    req: AccessRequestRecord,
    decision: 'approved' | 'rejected',
    grantAdmin?: boolean
  ) => Promise<void>;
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
  const [tab, setTab] = useState<AdminTab>(isRealOwner ? 'requests' : 'moderation');

  // CRUD form state
  const [cqSec, setCqSec] = useState<SectionKey>('COMBAT');
  const [cqTopic, setCqTopic] = useState(ALL_TOPICS[0].id);
  const [cqText, setCqText] = useState('');
  const [cqAns, setCqAns] = useState('');
  const [cqWrong, setCqWrong] = useState('');
  const [cqExp, setCqExp] = useState('');
  const [crudError, setCrudError] = useState<string | null>(null);

  // Admin add form state (strictly owner-only, max 2, officer-rank ONLY)
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRank, setNewAdminRank] = useState(OFFICER_RANKS[0]);
  const [newAdminUnit, setNewAdminUnit] = useState('');
  const [newAdminPos, setNewAdminPos] = useState('');
  const [adminFormMsg, setAdminFormMsg] = useState<string | null>(null);

  // Direct approved user form state (strictly owner-only)
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserUnit, setNewUserUnit] = useState('');
  const [newUserRank, setNewUserRank] = useState(ALL_RANKS[0]);
  const [newUserPos, setNewUserPos] = useState('');
  const [userFormMsg, setUserFormMsg] = useState<string | null>(null);

  const canAccess = effectiveRole === 'OWNER' || effectiveRole === 'ADMIN';

  if (!canAccess) {
    return (
      <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.adminTitle}</h2>
        </div>
        <div className="glass-surface rounded-2xl p-10 text-center max-w-xl mx-auto border border-rose-500/35">
          <div className="text-xs font-bold text-rose-300 uppercase tracking-[0.08em]">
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
  const adminSlotsOpen = canAddAdmin(admins);

  const tabs: { id: AdminTab; label: string }[] = [
    ...(isRealOwner
      ? [
          { id: 'requests' as AdminTab, label: `${t.adminTabRequests} (${pendingReqCount})` },
          { id: 'roles' as AdminTab, label: `${t.adminTabRoles} · ${admins.length}/${MAX_ADMINS}` },
        ]
      : []),
    { id: 'moderation', label: `${t.adminTabMod} (${pendingQuestions.length})` },
    { id: 'crud', label: t.adminTabCrud },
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
            : localizeText('Savol, to‘g‘ri javob va kamida 1 xato variant kiriting.', lang)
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
      setAdminFormMsg(t.adminMaxReached);
      return;
    }
    if (!isOfficerRank(newAdminRank)) {
      setAdminFormMsg(t.adminOfficerNote);
      return;
    }
    const loginOrEmail = newAdminEmail.trim().toLowerCase();
    if (!loginOrEmail) {
      setAdminFormMsg(localizeText('Login yoki email kiriting.', lang));
      return;
    }
    if (!newAdminPass) {
      setAdminFormMsg(localizeText('Parol kiriting.', lang));
      return;
    }
    if (loginOrEmail === OWNER_EMAIL) {
      setAdminFormMsg('Bu hisob allaqachon platforma Egasi.');
      return;
    }
    const ok = await onAddAdmin(
      loginOrEmail,
      newAdminName.trim() || 'Admin',
      newAdminRank,
      newAdminUnit.trim(),
      newAdminPos.trim(),
      newAdminPass
    );
    if (ok) {
      setNewAdminEmail('');
      setNewAdminPass('');
      setNewAdminName('');
      setNewAdminUnit('');
      setNewAdminPos('');
      setAdminFormMsg(null);
    }
  };

  const handleApprovedUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRealOwner) return;
    const loginOrEmail = newUserEmail.trim().toLowerCase();
    if (!loginOrEmail) {
      setUserFormMsg(localizeText('Login yoki email kiriting.', lang));
      return;
    }
    if (!newUserPass) {
      setUserFormMsg(localizeText('Parol kiriting.', lang));
      return;
    }
    const ok = await onAddApprovedUser(
      loginOrEmail,
      newUserName.trim() || 'Xizmatchi',
      newUserUnit.trim(),
      newUserRank,
      newUserPos.trim(),
      newUserPass
    );
    if (ok) {
      setNewUserEmail('');
      setNewUserPass('');
      setNewUserName('');
      setNewUserUnit('');
      setNewUserPos('');
      setUserFormMsg(null);
    }
  };

  return (
    <section className="max-w-[1240px] mx-auto px-5 py-10 pb-16 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.adminTitle}</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-[700px]">{t.adminDesc}</p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-300 shrink-0">
          <Shield className="w-4 h-4 text-emerald-400" />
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
                ? 'bg-gradient-to-r from-[#F43F5E]/25 via-[#3B82F6]/25 to-[#10B981]/25 border-white/25 text-white'
                : 'border-white/10 bg-[#0C1224]/60 text-slate-400 hover:text-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Owner-only Access Requests */}
      {tab === 'requests' && isRealOwner && (
        <div className="space-y-3">
          {accessRequests.length === 0 ? (
            <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
              {lang === 'ru'
                ? 'Новых заявок на доступ нет.'
                : lang === 'en'
                  ? 'No access requests yet.'
                  : localizeText('Hozircha yangi ruxsat so‘rovlari yo‘q.', lang)}
            </div>
          ) : (
            accessRequests.map((req) => {
              const rank = req.militaryRank || '';
              const unit = req.militaryUnit || req.unit || '—';
              const isOfficer = isOfficerRank(rank);
              const wantsAdmin = req.requestType === 'ADMIN';
              const canApproveAsAdmin = isOfficer && adminSlotsOpen;

              return (
                <div
                  key={req.id}
                  className={`glass-surface rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border ${
                    wantsAdmin ? 'border-sky-400/35' : 'border-white/12'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-base font-bold text-white">{req.fullName}</span>
                      <span
                        className={`text-[11px] font-bold uppercase ${
                          wantsAdmin ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {wantsAdmin ? 'ADMIN SO‘ROVI' : 'ODDIY XIZMATCHI'}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase ${
                          req.status === 'approved'
                            ? 'text-emerald-300'
                            : req.status === 'rejected'
                              ? 'text-rose-300'
                              : 'text-pink-300'
                        }`}
                      >
                        · {req.status}
                      </span>
                    </div>
                    <div className="font-mono-num text-xs text-sky-300">{req.email}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-1 text-xs text-slate-300 pt-1">
                      <div>
                        <span className="text-slate-500">{t.reqUnit}:</span>{' '}
                        <strong className="text-slate-200">{unit}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">{t.reqRank}:</span>{' '}
                        <strong className={isOfficer ? 'text-sky-300' : 'text-slate-200'}>
                          {rank || '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">{t.reqPosition}:</span>{' '}
                        <strong className="text-slate-200">{req.position || '—'}</strong>
                      </div>
                    </div>
                    {req.message && <p className="text-xs text-slate-400 pt-1">{req.message}</p>}
                    {wantsAdmin && !isOfficer && (
                      <p className="text-[11px] text-rose-300 flex items-center gap-1 pt-0.5">
                        <ShieldAlert className="w-3.5 h-3.5" /> {t.adminOfficerNote}
                      </p>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      <button
                        type="button"
                        onClick={() => void onHandleAccessRequest(req, 'approved', false)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> {t.adminApproveAsUser}
                      </button>

                      {wantsAdmin && (
                        <button
                          type="button"
                          disabled={!canApproveAsAdmin}
                          title={!adminSlotsOpen ? t.adminMaxReached : !isOfficer ? t.adminOfficerNote : ''}
                          onClick={() => void onHandleAccessRequest(req, 'approved', true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-sky-400/55 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5" /> {t.adminApproveAsAdmin}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void onHandleAccessRequest(req, 'rejected', false)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> {t.adminReject}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Owner-only Admins (max 2, officer-only) & Approved Users */}
      {tab === 'roles' && isRealOwner && (
        <div className="space-y-6">
          <div className="glass-surface rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-white">{t.adminAddAdminTitle}</h3>
                <p className="text-xs text-slate-400 mt-1">{t.adminOfficerNote}</p>
              </div>
              <span
                className={`text-xs font-bold font-mono-num ${
                  adminSlotsOpen ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                Admin: {admins.length} / {MAX_ADMINS}
              </span>
            </div>

            <div className="overflow-x-auto mb-5">
              <table className="w-full text-sm border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs text-sky-300 bg-[#060914]/60">
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">{t.reqFullName}</th>
                    <th className="py-2.5 px-3">{t.reqRank}</th>
                    <th className="py-2.5 px-3">{t.reqUnit}</th>
                    <th className="py-2.5 px-3">Rol</th>
                    <th className="py-2.5 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/[0.06]">
                    <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{OWNER_EMAIL}</td>
                    <td className="py-2.5 px-3 text-slate-200">{t.roleOwner}</td>
                    <td className="py-2.5 px-3 text-emerald-300 text-xs font-semibold">Platform Owner</td>
                    <td className="py-2.5 px-3 text-slate-400 text-xs">—</td>
                    <td className="py-2.5 px-3 text-pink-300 font-bold text-xs">OWNER</td>
                    <td className="py-2.5 px-3 text-slate-500 text-xs">🔒</td>
                  </tr>
                  {admins.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 px-3 text-xs text-slate-400">
                        {t.adminEmptyAdmins}
                      </td>
                    </tr>
                  ) : (
                    admins.map((a) => (
                      <tr key={a.email} className="border-b border-white/[0.06] last:border-b-0">
                        <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{a.email}</td>
                        <td className="py-2.5 px-3 text-slate-200">{a.name}</td>
                        <td className="py-2.5 px-3 text-sky-300 text-xs">{a.rank || '—'}</td>
                        <td className="py-2.5 px-3 text-slate-400 text-xs">{a.unit || '—'}</td>
                        <td className="py-2.5 px-3 text-sky-300 font-semibold text-xs">ADMIN</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => void onRemoveAdmin(a.email)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer"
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

            {!adminSlotsOpen ? (
              <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10 text-xs text-rose-200">
                {t.adminMaxReached}
              </div>
            ) : (
              <form onSubmit={(e) => void handleAdminSubmit(e)} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="admin0127 / email"
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500 font-mono-num"
                  />
                  <input
                    type="password"
                    required
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    placeholder={localizeText('Parol', lang)}
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder={t.reqFullName}
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                  />
                  <select
                    value={newAdminRank}
                    onChange={(e) => setNewAdminRank(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/90 text-xs text-slate-100"
                  >
                    {OFFICER_RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newAdminUnit}
                    onChange={(e) => setNewAdminUnit(e.target.value)}
                    placeholder={t.reqUnit}
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                  />
                  <input
                    type="text"
                    value={newAdminPos}
                    onChange={(e) => setNewAdminPos(e.target.value)}
                    placeholder={t.reqPosition}
                    className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-aurora-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> {t.adminAddAdminTitle}
                </button>
                {adminFormMsg && <p className="text-xs text-rose-400">{adminFormMsg}</p>}
              </form>
            )}
          </div>

          {/* Approved Users Card */}
          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-4">
              {t.roleUser} ({approvedUsers.length})
            </h3>

            {approvedUsers.length > 0 && (
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs text-emerald-300 bg-[#060914]/60">
                      <th className="py-2.5 px-3">Email</th>
                      <th className="py-2.5 px-3">{t.reqFullName}</th>
                      <th className="py-2.5 px-3">{t.reqRank}</th>
                      <th className="py-2.5 px-3">{t.reqUnit}</th>
                      <th className="py-2.5 px-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedUsers.map((u) => (
                      <tr key={u.email} className="border-b border-white/[0.06] last:border-b-0">
                        <td className="py-2.5 px-3 font-mono-num text-xs text-slate-200">{u.email}</td>
                        <td className="py-2.5 px-3 text-slate-200">{u.name}</td>
                        <td className="py-2.5 px-3 text-slate-300 text-xs">{u.rank || '—'}</td>
                        <td className="py-2.5 px-3 text-slate-400 text-xs">{u.unit || '—'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => void onRemoveApprovedUser(u.email)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer"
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

            <form onSubmit={(e) => void handleApprovedUserSubmit(e)} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                <input
                  type="text"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="login / email"
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500 font-mono-num"
                />
                <input
                  type="password"
                  required
                  value={newUserPass}
                  onChange={(e) => setNewUserPass(e.target.value)}
                  placeholder={localizeText('Parol', lang)}
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder={t.reqFullName}
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <select
                  value={newUserRank}
                  onChange={(e) => setNewUserRank(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/90 text-xs text-slate-100"
                >
                  {ALL_RANKS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newUserUnit}
                  onChange={(e) => setNewUserUnit(e.target.value)}
                  placeholder={t.reqUnit}
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <input
                  type="text"
                  value={newUserPos}
                  onChange={(e) => setNewUserPos(e.target.value)}
                  placeholder={t.reqPosition}
                  className="px-3 py-2 rounded-xl border border-white/15 bg-[#060914]/80 text-xs text-slate-100 placeholder:text-slate-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-400/50 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                + {t.adminApproveAsUser}
              </button>
              {userFormMsg && <p className="text-xs text-rose-400">{userFormMsg}</p>}
            </form>
          </div>
        </div>
      )}

      {/* Moderation queue */}
      {tab === 'moderation' &&
        (pendingQuestions.length > 0 ? (
          <div className="space-y-3">
            {pendingQuestions.map((q) => (
              <div
                key={q.id}
                className="glass-surface rounded-2xl p-5 border border-pink-500/30"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs mb-2">
                  <span className="font-semibold text-pink-300 font-mono-num">
                    {localizeText(q.topic, lang)} · {Math.round(q.confidence * 100)}%
                  </span>
                  <span className="font-mono-num text-slate-400">{q.source}</span>
                </div>
                <h4 className="text-base font-bold text-white mb-1.5">
                  {localizeText(q.text, lang)}
                </h4>
                <p className="text-sm text-emerald-300 mb-1">
                  <strong>{localizeText(q.answer, lang)}</strong>
                </p>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  {localizeText(q.explanation, lang)}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onModerateQuestion(q.id, 'approved')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> {t.adminApprove}
                  </button>
                  <button
                    type="button"
                    onClick={() => onModerateQuestion(q.id, 'rejected')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.adminReject}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-surface rounded-2xl p-8 text-sm text-emerald-300">
            {localizeText('Moderatsiya navbati bo‘sh!', lang)}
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
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100"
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
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100"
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
              placeholder="AK-74 avtomatining kalibri necha mm?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100 placeholder:text-slate-500"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100 placeholder:text-slate-500"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100 placeholder:text-slate-500"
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
              className="w-full min-h-[84px] px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#060914]/85 text-sm text-slate-100 placeholder:text-slate-500 resize-y"
            />
          </div>

          {crudError && <p className="text-xs text-rose-400 mb-3">{crudError}</p>}

          <button
            type="submit"
            className="btn-aurora-primary px-5 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            {isRealOwner ? t.adminApprove : t.reqSubmit}
          </button>
        </form>
      )}

      {/* Audit Log & Backup */}
      {tab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Audit Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-left text-sky-300 bg-[#060914]/60">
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
                      <td className="py-2 px-2.5 text-sky-300 font-semibold whitespace-nowrap">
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
                        <strong className="font-mono-num text-sky-300">{r.qId}:</strong> {r.reason}
                      </div>
                      <span className="text-pink-300 font-semibold">{r.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={onExportJson}
                className="btn-aurora-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> {t.adminExportJson}
              </button>
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> {t.adminExportCsv}
              </button>
              <button
                type="button"
                onClick={onResetLocalProgress}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-white/15 bg-[#0C1224]/70 text-slate-200 hover:border-rose-400/55 cursor-pointer"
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
