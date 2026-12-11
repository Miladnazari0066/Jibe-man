import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Flame,
  Gauge,
  Home,
  Heart,
  Landmark,
  PiggyBank,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { CATEGORIES, getCategoryById } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Account,
  Budget,
  CheckDirection,
  CheckItem,
  Commitment,
  CommitmentKind,
  MoreSubView,
  SavingsGoal,
  SharedEntry,
  SharedPocket,
  Transaction,
  UserPreferences,
} from '../types/finance';
import {
  calculateDailySafeSpend,
  computeMonthlySummary,
  computePersonalInflation,
  computeSharedPocketSummary,
  evaluateHandbrakePurchase,
  formatDigits,
  formatDisplayDate,
  formatMoney,
  formatNumericDate,
  formatYearMonth,
  getDaysRemainingInCycle,
  parseAmountInput,
  shiftYearMonth,
  todayIsoDate,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

export interface PlanningViewsProps {
  t: Translations;
  subView: MoreSubView;
  onChangeSubView: (view: MoreSubView) => void;
  preferences: UserPreferences;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  commitments: Commitment[];
  checks: CheckItem[];
  sharedPockets: SharedPocket[];
  sharedEntries: SharedEntry[];
  onSaveBudget: (categoryId: string, limit: number, periodYm?: string) => void;
  onDeleteBudget: (budgetId: string) => void;
  onApplySmartBudgets: (income: number, periodYm?: string) => void;
  onCreateGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onDepositGoal: (goalId: string, amount: number) => void;
  onDeleteGoal: (goalId: string) => void;
  onCreateCommitment: (com: Omit<Commitment, 'id'>) => void;
  onPayCommitment: (com: Commitment) => void;
  onDeleteCommitment: (comId: string) => void;
  onCreateCheck: (chk: Omit<CheckItem, 'id'>) => void;
  onClearCheck: (chk: CheckItem) => void;
  onDeleteCheck: (chkId: string) => void;
  onCreatePocket: (pocket: Omit<SharedPocket, 'id'>) => void;
  onCreateSharedEntry: (entry: Omit<SharedEntry, 'id' | 'createdAtMs'>) => void;
  onDeleteSharedEntry: (entryId: string) => void;
}

export const MorePlanningViews: React.FC<PlanningViewsProps> = ({
  t,
  subView,
  onChangeSubView,
  preferences,
  accounts,
  transactions,
  budgets,
  goals,
  commitments,
  checks,
  sharedPockets,
  sharedEntries,
  onSaveBudget,
  onDeleteBudget,
  onApplySmartBudgets,
  onCreateGoal,
  onDepositGoal,
  onDeleteGoal,
  onCreateCommitment,
  onPayCommitment,
  onDeleteCommitment,
  onCreateCheck,
  onClearCheck,
  onDeleteCheck,
  onCreatePocket,
  onCreateSharedEntry,
  onDeleteSharedEntry,
}) => {
  const { lang, currency, finStartDay } = preferences;
  const todayIso = todayIsoDate();
  const currentYm = todayIso.slice(0, 7);
  const BackIcon = lang === 'fa' ? ArrowRight : ArrowLeft;
  const PrevIcon = lang === 'fa' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'fa' ? ChevronLeft : ChevronRight;
  const RowChevron = lang === 'fa' ? ChevronLeft : ChevronRight;

  // Budgets local state
  const [budgetYm, setBudgetYm] = useState(currentYm);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budCat, setBudCat] = useState('food');
  const [budLimit, setBudLimit] = useState('');
  const [budError, setBudError] = useState('');

  // Jib-e Ma state
  const [selectedPocketId, setSelectedPocketId] = useState<string>('');
  const [showNewPocket, setShowNewPocket] = useState(false);
  const [pocketTitle, setPocketTitle] = useState('');
  const [pocketPartner, setPocketPartner] = useState('');
  const [pocketDesc, setPocketDesc] = useState('');
  const [entryTitle, setEntryTitle] = useState('');
  const [entryAmt, setEntryAmt] = useState('');
  const [entryPaidBy, setEntryPaidBy] = useState<'me' | 'partner'>('me');
  const [jibemaError, setJibemaError] = useState('');

  // Goals state
  const [showGoalForm, setShowGoalForm] = useState(goals.length > 0);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState(todayIso);
  const [goalError, setGoalError] = useState('');
  const [depositMap, setDepositMap] = useState<Record<string, string>>({});

  // Handbrake state
  const [hbItemName, setHbItemName] = useState('');
  const [hbPrice, setHbPrice] = useState('');
  const [hbEvaluatedPrice, setHbEvaluatedPrice] = useState<number | null>(null);
  const [hbError, setHbError] = useState('');

  // Commitments state
  const [comKind, setComKind] = useState<CommitmentKind>('installment');
  const [comTitle, setComTitle] = useState('');
  const [comAmt, setComAmt] = useState('');
  const [comCount, setComCount] = useState('6');
  const [comDue, setComDue] = useState(todayIso);
  const [comAcc, setComAcc] = useState(accounts[0]?.id || 'acc_main');
  const [comError, setComError] = useState('');

  // Checks state
  const [chkDir, setChkDir] = useState<CheckDirection>('issued');
  const [chkTitle, setChkTitle] = useState('');
  const [chkParty, setChkParty] = useState('');
  const [chkAmt, setChkAmt] = useState('');
  const [chkDue, setChkDue] = useState(todayIso);
  const [chkAcc, setChkAcc] = useState(accounts[0]?.id || 'acc_main');
  const [chkError, setChkError] = useState('');

  const inputClass =
    'h-11 rounded-2xl jib-subtile px-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]';

  const SubHeader = ({
    title,
    subtitle,
    onBack,
  }: {
    title: string;
    subtitle?: string;
    onBack?: () => void;
  }) => (
    <div className="flex items-start gap-3 mb-5">
      <button
        type="button"
        onClick={onBack || (() => onChangeSubView('hub'))}
        aria-label={t.backBtn}
        className="w-10 h-10 rounded-full jib-surface flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-white/15 jib-transition cursor-pointer shrink-0"
      >
        <BackIcon className="w-4 h-4" />
      </button>
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );

  // 1. Jib-e Ma (Shared Pockets matching Frame 00:20)
  if (subView === 'jibema') {
    const activePocket = sharedPockets.find((p) => p.id === selectedPocketId) || null;

    if (activePocket && selectedPocketId) {
      const pocketEntries = sharedEntries
        .filter((e) => e.pocketId === activePocket.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const summary = computeSharedPocketSummary(pocketEntries);

      const handleAddEntry = (e: React.FormEvent) => {
        e.preventDefault();
        const amt = parseAmountInput(entryAmt);
        if (!entryTitle.trim() || amt <= 0) {
          setJibemaError(t.errInvalidAmount);
          return;
        }
        setJibemaError('');
        onCreateSharedEntry({
          pocketId: activePocket.id,
          title: entryTitle.trim(),
          amount: amt,
          paidBy: entryPaidBy,
          date: todayIso,
        });
        setEntryTitle('');
        setEntryAmt('');
      };

      return (
        <div className="space-y-5">
          <SubHeader
            title={activePocket.title}
            subtitle={`${activePocket.description} · ${activePocket.partnerName}`}
            onBack={() => setSelectedPocketId('')}
          />

          <section className="jib-surface rounded-[28px] p-5 space-y-4">
            <div className="grid grid-cols-3 text-center">
              <div className="px-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.totalSharedLabel}
                </div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums mt-1">
                  {formatMoney(summary.total, currency, lang, { compact: true })}
                </div>
              </div>
              <div className="border-s jib-divider px-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.paidByMe}
                </div>
                <div className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                  {formatMoney(summary.myPaid, currency, lang, { compact: true })}
                </div>
              </div>
              <div className="border-s jib-divider px-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {activePocket.partnerName}
                </div>
                <div className="text-sm sm:text-base font-black text-indigo-600 dark:text-indigo-300 tabular-nums mt-1">
                  {formatMoney(summary.partnerPaid, currency, lang, { compact: true })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-indigo-500/10 border border-indigo-500/20 px-4 py-3 text-center text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-200 tabular-nums">
              {summary.netSettlement === 0
                ? t.settlementEven
                : summary.netSettlement > 0
                  ? `${t.settlementOwedToYou} ${formatMoney(summary.netSettlement, currency, lang)}`
                  : `${t.settlementYouOwe} ${formatMoney(Math.abs(summary.netSettlement), currency, lang)}`}
            </div>
          </section>

          <form onSubmit={handleAddEntry} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t.addSharedExpenseBtn}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder={t.titleLabel}
                aria-label={t.titleLabel}
                className={inputClass}
              />
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={entryAmt}
                onChange={(e) => setEntryAmt(e.target.value)}
                placeholder={t.amountLabel}
                aria-label={t.amountLabel}
                className={`${inputClass} font-mono-num`}
              />
              <select
                value={entryPaidBy}
                onChange={(e) => setEntryPaidBy(e.target.value as 'me' | 'partner')}
                aria-label={t.paidByMe}
                className={inputClass}
              >
                <option value="me">{t.paidByMe}</option>
                <option value="partner">{activePocket.partnerName}</option>
              </select>
              <button
                type="submit"
                className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
              >
                {t.saveBtn}
              </button>
            </div>
            {jibemaError && <p className="text-xs font-bold text-rose-500">{jibemaError}</p>}
          </form>

          <div className="jib-surface rounded-[28px] divide-y jib-divider overflow-hidden shadow-sm">
            {pocketEntries.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {t.noTransactionsSubtitle}
              </div>
            ) : (
              pocketEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {entry.paidBy === 'me' ? t.paidByMe : activePocket.partnerName} ·{' '}
                      {formatNumericDate(entry.date, lang)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {formatMoney(entry.amount, currency, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSharedEntry(entry.id)}
                      aria-label={`${t.deleteBtn} ${entry.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    const handleCreatePocketSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!pocketTitle.trim() || !pocketPartner.trim()) {
        setJibemaError(t.errRequiredField);
        return;
      }
      setJibemaError('');
      onCreatePocket({
        title: pocketTitle.trim(),
        partnerName: pocketPartner.trim(),
        description: pocketDesc.trim() || pocketTitle.trim(),
        icon: 'users',
      });
      setPocketTitle('');
      setPocketPartner('');
      setPocketDesc('');
      setShowNewPocket(false);
    };

    return (
      <div className="space-y-5">
        <SubHeader title={t.jibemaTitle} subtitle={t.jibemaSubtitle} />

        <div className="jib-surface rounded-[28px] overflow-hidden divide-y jib-divider shadow-sm">
          {sharedPockets.map((poc) => {
            const count = sharedEntries.filter((e) => e.pocketId === poc.id).length;
            return (
              <button
                key={poc.id}
                type="button"
                onClick={() => setSelectedPocketId(poc.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                    {poc.icon === 'heart' ? (
                      <Heart className="w-5 h-5" aria-hidden="true" />
                    ) : poc.icon === 'home' ? (
                      <Home className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Users className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {poc.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {poc.description} ({formatDigits(count, lang)})
                    </div>
                  </div>
                </div>
                <RowChevron className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowNewPocket((v) => !v)}
          className="w-full h-11 rounded-2xl jib-surface text-xs font-extrabold text-indigo-600 dark:text-indigo-300 flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newPocketBtn}</span>
        </button>

        {showNewPocket && (
          <form
            onSubmit={handleCreatePocketSubmit}
            className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={pocketTitle}
                onChange={(e) => setPocketTitle(e.target.value)}
                placeholder={t.pocketTitlePlaceholder}
                aria-label={t.pocketTitlePlaceholder}
                className={inputClass}
              />
              <input
                type="text"
                value={pocketPartner}
                onChange={(e) => setPocketPartner(e.target.value)}
                placeholder={t.pocketPartnerPlaceholder}
                aria-label={t.pocketPartnerPlaceholder}
                className={inputClass}
              />
              <input
                type="text"
                value={pocketDesc}
                onChange={(e) => setPocketDesc(e.target.value)}
                placeholder={t.pocketDescPlaceholder}
                aria-label={t.pocketDescPlaceholder}
                className={inputClass}
              />
            </div>
            {jibemaError && <p className="text-xs font-bold text-rose-500">{jibemaError}</p>}
            <button
              type="submit"
              className="px-5 h-10 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </form>
        )}
      </div>
    );
  }

  // 2. Monthly Budget (Matches Frames 00:23 - 00:24)
  if (subView === 'budgets') {
    const monthly = computeMonthlySummary(transactions, budgetYm);
    const periodBudgets = budgets.filter((b) => b.period === budgetYm);
    const expenseCategories = CATEGORIES.filter((c) => c.type === 'expense');
    const spentByCat = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && tx.date.startsWith(budgetYm)) {
        spentByCat.set(tx.categoryId, (spentByCat.get(tx.categoryId) || 0) + tx.amount);
      }
    }

    const totalBudgetLimit = periodBudgets.reduce((s, b) => s + b.limit, 0);
    const totalBudgetSpent = periodBudgets.reduce(
      (s, b) => s + (spentByCat.get(b.categoryId) || 0),
      0,
    );
    const overallPct =
      totalBudgetLimit > 0 ? Math.min(100, Math.round((totalBudgetSpent / totalBudgetLimit) * 100)) : 0;
    const daysLeft = getDaysRemainingInCycle(todayIso, finStartDay);
    const remainingBudget = Math.max(0, totalBudgetLimit - totalBudgetSpent);
    const dailyShare = daysLeft > 0 && remainingBudget > 0 ? Math.floor(remainingBudget / daysLeft) : 0;
    const overCapCount = periodBudgets.filter(
      (b) => (spentByCat.get(b.categoryId) || 0) > b.limit,
    ).length;

    const ringRadius = 36;
    const ringCirc = 2 * Math.PI * ringRadius;
    const ringOffset = ringCirc - (overallPct / 100) * ringCirc;

    const handleBudgetSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const val = parseAmountInput(budLimit);
      if (val <= 0) {
        setBudError(t.errInvalidAmount);
        return;
      }
      setBudError('');
      onSaveBudget(budCat, val, budgetYm);
      setBudLimit('');
      setShowBudgetForm(false);
    };

    return (
      <div className="space-y-4">
        <SubHeader title={t.budgetsTitle} />

        {/* Fiscal Month Switcher */}
        <section className="jib-surface rounded-[28px] p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBudgetYm((m) => shiftYearMonth(m, -1))}
            aria-label={t.prevPeriod}
            className="w-9 h-9 rounded-full jib-subtile flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <PrevIcon className="w-4 h-4" />
          </button>
          <div className="text-center">
            <div className="text-base font-black text-slate-900 dark:text-white">
              {formatYearMonth(budgetYm, lang)}
            </div>
            <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 mt-0.5">
              {t.currentFiscalMonthBadge}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBudgetYm((m) => shiftYearMonth(m, 1))}
            aria-label={t.nextPeriod}
            className="w-9 h-9 rounded-full jib-subtile flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <NextIcon className="w-4 h-4" />
          </button>
        </section>

        {/* Fiscal Start Day Card */}
        <section className="jib-surface rounded-[28px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
              {formatDigits(finStartDay, lang)}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.fiscalMonthStartLabel}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {t.fiscalMonthStartDesc}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChangeSubView('profile')}
            className="text-xs font-bold text-slate-500 dark:text-slate-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {formatDigits(daysLeft, lang)} {lang === 'fa' ? 'روز مانده' : 'days left'}
          </button>
        </section>

        {/* Summary Ring + Unboxed 4-Metric Strip */}
        <section className="jib-surface rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="relative w-22 h-22 shrink-0 flex items-center justify-center">
              <svg className="w-22 h-22 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-200 dark:text-white/10"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="text-indigo-500 dark:text-indigo-400 transition-all duration-500"
                />
              </svg>
              <span className="absolute text-sm font-black tabular-nums text-slate-900 dark:text-white">
                {formatDigits(overallPct, lang)}%
              </span>
            </div>

            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.totalMonthBudgetLabel}
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums mt-1">
                {formatMoney(totalBudgetSpent, currency, lang, { showUnit: false })}{' '}
                {t.spentOfLabel} {formatMoney(totalBudgetLimit, currency, lang)}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t jib-divider grid grid-cols-2 sm:grid-cols-4 text-center">
            <div className="px-2 pb-2.5 sm:pb-0">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.daysLeftStat}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums mt-1">
                {formatDigits(daysLeft, lang)}
              </div>
            </div>
            <div className="border-s jib-divider px-2 pb-2.5 sm:pb-0">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.dailyShareStat}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums mt-1">
                {dailyShare > 0
                  ? formatMoney(dailyShare, currency, lang, { compact: true, showUnit: false })
                  : formatDigits(0, lang)}
              </div>
            </div>
            <div className="sm:border-s jib-divider px-2 pt-2.5 sm:pt-0 border-t sm:border-t-0">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.savingsStat}
              </div>
              <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                {monthly.net > 0
                  ? formatMoney(monthly.net, currency, lang, { compact: true, showUnit: false })
                  : formatDigits(0, lang)}
              </div>
            </div>
            <div className="border-s jib-divider px-2 pt-2.5 sm:pt-0 border-t sm:border-t-0">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.overCapStat}
              </div>
              <div className="text-sm font-black text-rose-600 dark:text-rose-400 tabular-nums mt-1">
                {formatDigits(overCapCount, lang)}
              </div>
            </div>
          </div>
        </section>

        {/* Empty State or Category Caps */}
        {periodBudgets.length === 0 ? (
          <section className="jib-surface rounded-[28px] p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-500 mx-auto flex items-center justify-center">
              <Briefcase className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              {t.noBudgetsTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              {t.noBudgetsDesc}
            </p>
          </section>
        ) : (
          <div className="space-y-3">
            {periodBudgets.map((bud) => {
              const cat = getCategoryById(bud.categoryId);
              const spent = spentByCat.get(bud.categoryId) || 0;
              const pct = Math.round((spent / bud.limit) * 100);
              const over = pct > 100;

              return (
                <div key={bud.id} className="jib-surface rounded-[28px] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                      >
                        <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {lang === 'fa' ? cat.labelFa : cat.labelEn}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatMoney(spent, currency, lang, { showUnit: false })}{' '}
                          {t.spentOfLabel} {formatMoney(bud.limit, currency, lang)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-extrabold tabular-nums ${
                          over
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-indigo-600 dark:text-indigo-300'
                        }`}
                      >
                        {formatDigits(pct, lang)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteBudget(bud.id)}
                        aria-label={`${t.deleteBtn} ${lang === 'fa' ? cat.labelFa : cat.labelEn}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${over ? 'bg-rose-500' : 'bg-indigo-500'}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Buttons matching Frame 00:24 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onApplySmartBudgets(monthly.income || 45_000_000, budgetYm)}
            className="h-12 rounded-2xl jib-surface text-xs font-extrabold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>{t.splitMonthlyIncomeBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBudgetForm((v) => !v)}
            className="h-12 rounded-2xl jib-liquid-cta text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.singleCategoryCapBtn}</span>
          </button>
        </div>

        {showBudgetForm && (
          <form onSubmit={handleBudgetSubmit} className="jib-surface rounded-[28px] p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t.singleCategoryCapBtn}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={budCat}
                onChange={(e) => setBudCat(e.target.value)}
                aria-label={t.categoryLabel}
                className={inputClass}
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'fa' ? c.labelFa : c.labelEn}
                  </option>
                ))}
              </select>
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={budLimit}
                onChange={(e) => {
                  setBudLimit(e.target.value);
                  if (budError) setBudError('');
                }}
                placeholder={t.monthlyLimitLabel}
                aria-label={t.monthlyLimitLabel}
                className={`${inputClass} font-mono-num`}
              />
              <button
                type="submit"
                className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
              >
                {t.saveBtn}
              </button>
            </div>
            {budError && <p className="text-xs font-bold text-rose-500">{budError}</p>}
          </form>
        )}
      </div>
    );
  }

  // 3. Goals (Matches Frame 00:26)
  if (subView === 'goals') {
    const handleGoalSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const target = parseAmountInput(goalTarget);
      if (!goalTitle.trim() || target <= 0) {
        setGoalError(t.errInvalidAmount);
        return;
      }
      setGoalError('');
      onCreateGoal({
        title: goalTitle.trim(),
        targetAmount: target,
        savedAmount: 0,
        deadline: goalDeadline,
        icon: 'shield',
      });
      setGoalTitle('');
      setGoalTarget('');
    };

    return (
      <div className="space-y-4">
        <SubHeader title={t.goalsTitle} />

        {goals.length === 0 ? (
          <div className="jib-surface rounded-[28px] p-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 mx-auto flex items-center justify-center">
              <Target className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white pt-1">
              {t.noGoalsTitle}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.noGoalsDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100));
              const done = g.savedAmount >= g.targetAmount;
              const depVal = depositMap[g.id] || '';
              return (
                <div key={g.id} className="jib-surface rounded-[28px] p-5 space-y-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                        <CategoryIcon name={g.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {g.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDisplayDate(g.deadline, lang, { short: true })}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(g.id)}
                      aria-label={`${t.deleteBtn} ${g.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums text-slate-800 dark:text-slate-200">
                      <span>{formatMoney(g.savedAmount, currency, lang, { showUnit: false })}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatMoney(g.targetAmount, currency, lang)} · {formatDigits(pct, lang)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {done ? (
                    <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.goalCompleted}</span>
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={depVal}
                        onChange={(e) =>
                          setDepositMap((m) => ({ ...m, [g.id]: e.target.value }))
                        }
                        placeholder={t.depositAmountLabel}
                        aria-label={`${t.depositAmountLabel} ${g.title}`}
                        className={`flex-1 h-10 rounded-2xl jib-subtile px-3 text-xs font-mono-num`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const amt = parseAmountInput(depVal);
                          if (amt > 0) {
                            onDepositGoal(g.id, amt);
                            setDepositMap((m) => ({ ...m, [g.id]: '' }));
                          }
                        }}
                        className="px-4 h-10 rounded-xl jib-liquid-cta text-white text-xs font-bold cursor-pointer"
                      >
                        {t.depositBtn}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowGoalForm((v) => !v)}
          className="w-full h-12 rounded-2xl jib-surface text-xs font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newGoalBtn}</span>
        </button>

        {showGoalForm && (
          <form onSubmit={handleGoalSubmit} className="jib-surface rounded-[28px] p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder={t.goalTitleLabel}
                aria-label={t.goalTitleLabel}
                className={inputClass}
              />
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder={t.targetAmountLabel}
                aria-label={t.targetAmountLabel}
                className={`${inputClass} font-mono-num`}
              />
              <input
                type="date"
                dir="ltr"
                value={goalDeadline}
                onChange={(e) => setGoalDeadline(e.target.value)}
                aria-label={t.deadlineLabel}
                className={inputClass}
              />
              <button
                type="submit"
                className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
              >
                {t.saveBtn}
              </button>
            </div>
            {goalError && <p className="text-xs font-bold text-rose-500">{goalError}</p>}
          </form>
        )}

        {/* Shortcut to Debts & Installments matching Frame 00:26 */}
        <button
          type="button"
          onClick={() => onChangeSubView('commitments')}
          className="w-full jib-surface rounded-[28px] p-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.goalsDebtShortcutTitle}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.goalsDebtShortcutDesc}
              </div>
            </div>
          </div>
          <RowChevron className="w-4 h-4 text-slate-400" aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 4. Smart Handbrake ("ترمز دستی هوشمند")
  if (subView === 'handbrake') {
    const primaryAcc = accounts.find((a) => a.isDefault) || accounts[0];
    const safeSpend = primaryAcc
      ? calculateDailySafeSpend({
          account: primaryAcc,
          transactions,
          commitments,
          todayIso,
          finStartDay,
        })
      : null;
    const totalLiquid = accounts.reduce((s, a) => s + a.balance, 0);
    const pendingLiabilities = commitments
      .filter((c) => c.status === 'active' && c.kind !== 'receivable')
      .reduce((s, c) => s + c.installmentAmount, 0);

    const evaluation =
      hbEvaluatedPrice !== null && hbEvaluatedPrice > 0
        ? evaluateHandbrakePurchase({
            price: hbEvaluatedPrice,
            safeSpend,
            totalLiquid,
            pendingLiabilities,
          })
        : null;

    const handleEvaluate = (e: React.FormEvent) => {
      e.preventDefault();
      const val = parseAmountInput(hbPrice);
      if (val <= 0) {
        setHbError(t.errInvalidAmount);
        return;
      }
      setHbError('');
      setHbEvaluatedPrice(val);
    };

    return (
      <div className="space-y-5">
        <SubHeader title={t.handbrakeTitle} subtitle={t.handbrakeSubtitle} />

        <form onSubmit={handleEvaluate} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={hbItemName}
              onChange={(e) => setHbItemName(e.target.value)}
              placeholder={t.itemNamePlaceholder}
              aria-label={t.itemNamePlaceholder}
              className={inputClass}
            />
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={hbPrice}
              onChange={(e) => {
                setHbPrice(e.target.value);
                if (hbError) setHbError('');
              }}
              placeholder={t.itemPriceLabel}
              aria-label={t.itemPriceLabel}
              className={`${inputClass} font-mono-num`}
            />
            <button
              type="submit"
              className="h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <Gauge className="w-4 h-4" aria-hidden="true" />
              <span>{t.evaluatePurchaseBtn}</span>
            </button>
          </div>
          {hbError && <p className="text-xs font-bold text-rose-500">{hbError}</p>}
        </form>

        {evaluation && (
          <section className="jib-surface rounded-[28px] p-6 space-y-5 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  evaluation.verdict === 'safe'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : evaluation.verdict === 'caution'
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'bg-rose-500/15 text-rose-500'
                }`}
              >
                {evaluation.verdict === 'safe' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : evaluation.verdict === 'caution' ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : (
                  <ShieldAlert className="w-6 h-6" />
                )}
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {hbItemName ? `${hbItemName} — ` : ''}
                  {evaluation.verdict === 'safe'
                    ? t.verdictSafeTitle
                    : evaluation.verdict === 'caution'
                      ? t.verdictCautionTitle
                      : t.verdictStopTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 mt-1 leading-relaxed">
                  {evaluation.verdict === 'safe'
                    ? t.verdictSafeDesc
                    : evaluation.verdict === 'caution'
                      ? t.verdictCautionDesc
                      : t.verdictStopDesc}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t jib-divider grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0">
              <div className="sm:pe-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.daysOfAllowanceLabel}
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">
                  {formatDigits(evaluation.daysOfAllowance, lang)}
                </div>
              </div>
              <div className="sm:border-s jib-divider sm:px-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.newDailyShareLabel}
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">
                  {formatMoney(evaluation.projectedDailyShare, currency, lang, { compact: true })}
                </div>
              </div>
              <div className="sm:border-s jib-divider sm:ps-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.liquidShareLabel}
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">
                  {formatDigits(evaluation.liquidSharePct, lang)}%
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // 5. My Inflation ("تورم من" matching Frame 00:28)
  if (subView === 'inflation') {
    const prevYm = shiftYearMonth(currentYm, -1);
    const inflation = computePersonalInflation(transactions, currentYm, prevYm);

    return (
      <div className="space-y-5">
        <SubHeader title={t.inflationTitle} subtitle={t.inflationSubtitle} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="jib-surface rounded-[28px] p-5 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.overallChangeLabel}
            </div>
            <div
              className={`mt-1.5 text-2xl font-black tabular-nums flex items-center gap-2 ${
                inflation.overallPct > 0
                  ? 'text-rose-500'
                  : inflation.overallPct < 0
                    ? 'text-emerald-500'
                    : 'text-slate-900 dark:text-white'
              }`}
            >
              {inflation.overallPct > 0 ? (
                <TrendingUp className="w-5 h-5" />
              ) : (
                <TrendingDown className="w-5 h-5" />
              )}
              <span>
                {inflation.overallPct > 0 ? '+' : ''}
                {formatDigits(inflation.overallPct, lang)}%
              </span>
            </div>
          </div>

          <div className="jib-surface rounded-[28px] p-5 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.currentMonthSpendLabel}
            </div>
            <div className="mt-1.5 text-xl font-black text-slate-900 dark:text-white tabular-nums">
              {formatMoney(inflation.currentTotal, currency, lang)}
            </div>
          </div>

          <div className="jib-surface rounded-[28px] p-5 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.prevMonthSpendLabel}
            </div>
            <div className="mt-1.5 text-xl font-black text-slate-900 dark:text-white tabular-nums">
              {formatMoney(inflation.previousTotal, currency, lang)}
            </div>
          </div>
        </div>

        <div className="jib-surface rounded-[28px] divide-y jib-divider overflow-hidden shadow-sm">
          {inflation.rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noDataPeriod}
            </div>
          ) : (
            inflation.rows.map((row) => {
              const cat = getCategoryById(row.categoryId);
              return (
                <div
                  key={row.categoryId}
                  className="px-5 py-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {lang === 'fa' ? cat.labelFa : cat.labelEn}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {t.prevMonthSpendLabel}:{' '}
                        {formatMoney(row.previousSpent, currency, lang, { compact: true })} →{' '}
                        {formatMoney(row.currentSpent, currency, lang, { compact: true })}
                      </div>
                    </div>
                  </div>
                  <span
                    dir="ltr"
                    className={`px-3 py-1 rounded-xl text-xs font-black tabular-nums ${
                      row.changePct > 0
                        ? 'bg-rose-500/15 text-rose-500'
                        : 'bg-emerald-500/15 text-emerald-500'
                    }`}
                  >
                    {row.changePct > 0 ? '+' : ''}
                    {formatDigits(row.changePct, lang)}%
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // 6. Savings Reserves ("پس‌انداز")
  if (subView === 'savings') {
    const reserveAccounts = accounts.filter((a) => a.type === 'savings');
    const reserveTotal = reserveAccounts.reduce((s, a) => s + a.balance, 0);
    const goalsTotal = goals.reduce((s, g) => s + g.savedAmount, 0);

    return (
      <div className="space-y-5">
        <SubHeader title={t.savingsTitle} subtitle={t.savingsSubtitle} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="jib-surface rounded-[28px] p-5 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.reserveAccountsLabel}
            </div>
            <div className="mt-1.5 text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatMoney(reserveTotal, currency, lang)}
            </div>
          </div>
          <div className="jib-surface rounded-[28px] p-5 shadow-sm">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.goalsProgressLabel}
            </div>
            <div className="mt-1.5 text-2xl font-black text-indigo-600 dark:text-indigo-300 tabular-nums">
              {formatMoney(goalsTotal, currency, lang)}
            </div>
          </div>
        </div>

        <section className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t.reserveAccountsLabel}
            </h2>
            <button
              type="button"
              onClick={() => onChangeSubView('accounts')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              {t.newAccountBtn}
            </button>
          </div>
          {reserveAccounts.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.noAssetsDesc}</p>
          ) : (
            <div className="space-y-2.5">
              {reserveAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="jib-subtile rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <PiggyBank className="w-5 h-5 text-amber-500" aria-hidden="true" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {acc.name}
                    </span>
                  </div>
                  <span className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
                    {formatMoney(acc.balance, currency, lang)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <button
          type="button"
          onClick={() => onChangeSubView('goals')}
          className="w-full h-12 rounded-2xl jib-liquid-cta text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Target className="w-4 h-4" />
          <span>{t.goalsTitle}</span>
        </button>
      </div>
    );
  }

  // 7. Commitments ("بدهی و اقساط")
  if (subView === 'commitments') {
    const kindLabels: Record<CommitmentKind, string> = {
      installment: t.kindInstallment,
      loan: t.kindLoan,
      receivable: t.kindReceivable,
      recurring: t.kindRecurring,
    };

    const handleCommitmentSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const amt = parseAmountInput(comAmt);
      const count = Math.max(1, Math.min(600, Math.round(Number(comCount) || 1)));
      if (!comTitle.trim() || amt <= 0) {
        setComError(t.errInvalidAmount);
        return;
      }
      setComError('');
      onCreateCommitment({
        kind: comKind,
        title: comTitle.trim(),
        installmentAmount: amt,
        totalCount: count,
        paidCount: 0,
        totalAmount: amt * count,
        paidAmount: 0,
        dueDay: Number(comDue.slice(8, 10)) || 1,
        nextDueDate: comDue,
        status: 'active',
        accountId: comAcc,
      });
      setComTitle('');
      setComAmt('');
    };

    return (
      <div className="space-y-5">
        <SubHeader title={t.commitmentsTitle} />

        <form
          onSubmit={handleCommitmentSubmit}
          className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm"
        >
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.newCommitmentBtn}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={comKind}
              onChange={(e) => setComKind(e.target.value as CommitmentKind)}
              aria-label={t.accountTypeLabel}
              className={inputClass}
            >
              <option value="installment">{t.kindInstallment}</option>
              <option value="loan">{t.kindLoan}</option>
              <option value="receivable">{t.kindReceivable}</option>
              <option value="recurring">{t.kindRecurring}</option>
            </select>
            <input
              type="text"
              value={comTitle}
              onChange={(e) => setComTitle(e.target.value)}
              placeholder={t.titleLabel}
              aria-label={t.titleLabel}
              className={inputClass}
            />
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={comAmt}
              onChange={(e) => setComAmt(e.target.value)}
              placeholder={t.installmentAmountLabel}
              aria-label={t.installmentAmountLabel}
              className={`${inputClass} font-mono-num`}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="number"
              min={1}
              max={600}
              dir="ltr"
              value={comCount}
              onChange={(e) => setComCount(e.target.value)}
              placeholder={t.totalCountLabel}
              aria-label={t.totalCountLabel}
              className={`${inputClass} font-mono-num`}
            />
            <input
              type="date"
              dir="ltr"
              value={comDue}
              onChange={(e) => setComDue(e.target.value)}
              aria-label={t.nextDueLabel}
              className={inputClass}
            />
            <select
              value={comAcc}
              onChange={(e) => setComAcc(e.target.value)}
              aria-label={t.accountLabel}
              className={inputClass}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>
          {comError && <p className="text-xs font-bold text-rose-500">{comError}</p>}
        </form>

        {commitments.length === 0 ? (
          <div className="jib-surface rounded-[28px] p-8 text-center">
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              {t.noCommitmentsTitle}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.noCommitmentsDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {commitments.map((com) => {
              const pct = Math.min(100, Math.round((com.paidCount / com.totalCount) * 100));
              const done = com.status === 'completed';

              return (
                <div key={com.id} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {kindLabels[com.kind]} · {done ? t.completedStatus : t.activeStatus}
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {com.title}
                        </h3>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {t.nextDueLabel}: {formatDisplayDate(com.nextDueDate, lang, { short: true })}
                          {' · '}
                          {formatDigits(com.paidCount, lang)}/{formatDigits(com.totalCount, lang)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                        {formatMoney(com.installmentAmount, currency, lang)}
                      </span>
                      {!done && (
                        <button
                          type="button"
                          onClick={() => onPayCommitment(com)}
                          className="px-3.5 py-2 rounded-xl jib-liquid-cta text-white text-xs font-bold cursor-pointer"
                        >
                          {com.kind === 'receivable' ? t.receivePaymentBtn : t.payInstallmentBtn}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteCommitment(com.id)}
                        aria-label={`${t.deleteBtn} ${com.title}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 8. Checks ("چک‌ها")
  const handleCheckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseAmountInput(chkAmt);
    if (!chkTitle.trim() || amt <= 0) {
      setChkError(t.errInvalidAmount);
      return;
    }
    setChkError('');
    onCreateCheck({
      direction: chkDir,
      title: chkTitle.trim(),
      counterparty: chkParty.trim() || '-',
      amount: amt,
      dueDate: chkDue,
      status: 'pending',
      accountId: chkAcc,
    });
    setChkTitle('');
    setChkParty('');
    setChkAmt('');
  };

  return (
    <div className="space-y-5">
      <SubHeader title={t.checksTitle} subtitle={t.checksSubtitle} />

      <form onSubmit={handleCheckSubmit} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.newCheckBtn}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={chkDir}
            onChange={(e) => setChkDir(e.target.value as CheckDirection)}
            aria-label={t.newCheckBtn}
            className={inputClass}
          >
            <option value="issued">{t.checkIssued}</option>
            <option value="received">{t.checkReceived}</option>
          </select>
          <input
            type="text"
            value={chkTitle}
            onChange={(e) => setChkTitle(e.target.value)}
            placeholder={t.titleLabel}
            aria-label={t.titleLabel}
            className={inputClass}
          />
          <input
            type="text"
            value={chkParty}
            onChange={(e) => setChkParty(e.target.value)}
            placeholder={t.counterpartyLabel}
            aria-label={t.counterpartyLabel}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={chkAmt}
            onChange={(e) => setChkAmt(e.target.value)}
            placeholder={t.amountLabel}
            aria-label={t.amountLabel}
            className={`${inputClass} font-mono-num`}
          />
          <input
            type="date"
            dir="ltr"
            value={chkDue}
            onChange={(e) => setChkDue(e.target.value)}
            aria-label={t.nextDueLabel}
            className={inputClass}
          />
          <select
            value={chkAcc}
            onChange={(e) => setChkAcc(e.target.value)}
            aria-label={t.accountLabel}
            className={inputClass}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
          >
            {t.saveBtn}
          </button>
        </div>
        {chkError && <p className="text-xs font-bold text-rose-500">{chkError}</p>}
      </form>

      {checks.length === 0 ? (
        <div className="jib-surface rounded-[28px] p-8 text-center">
          <p className="text-base font-extrabold text-slate-900 dark:text-white">
            {t.noChecksTitle}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.noChecksDesc}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {checks.map((chk) => {
            const cleared = chk.status === 'cleared';
            return (
              <div
                key={chk.id}
                className="jib-surface rounded-[28px] p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      chk.direction === 'received'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {chk.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {chk.direction === 'issued' ? t.checkIssued : t.checkReceived} ·{' '}
                      {chk.counterparty} · {formatDisplayDate(chk.dueDate, lang, { short: true })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(chk.amount, currency, lang)}
                  </span>
                  {cleared ? (
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-bold">
                      {t.checkCleared}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onClearCheck(chk)}
                      className="px-3 py-1.5 rounded-xl jib-liquid-cta text-white text-xs font-bold cursor-pointer"
                    >
                      {t.markClearedBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteCheck(chk.id)}
                    aria-label={`${t.deleteBtn} ${chk.title}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
