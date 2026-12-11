import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Gem,
  Landmark,
  Minus,
  Moon,
  Plus,
  Sun,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Account,
  Asset,
  CoachPersonaId,
  Commitment,
  CurrencyCode,
  Language,
  MainTab,
  MoreSubView,
  Transaction,
  TransactionType,
} from '../types/finance';
import {
  calculateDailySafeSpend,
  computeMonthlySummary,
  daysUntilDate,
  findAlternativeAccount,
  formatDigits,
  formatDisplayDate,
  formatMoney,
  formatNumericDate,
  formatTimeFromMs,
  generateCoachAdvice,
  shiftIsoDate,
  todayIsoDate,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  t: Translations;
  lang: Language;
  currency: CurrencyCode;
  finStartDay: number;
  displayName: string;
  coachPersona: CoachPersonaId;
  accounts: Account[];
  assets: Asset[];
  selectedAccountId: string;
  onSelectAccount: (id: string) => void;
  transactions: Transaction[];
  commitments: Commitment[];
  onQuickAdd: (type: TransactionType) => void;
  onEditTx: (tx: Transaction) => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenMoreModule: (subView: MoreSubView) => void;
  onPayCommitment: (commitment: Commitment) => void;
}

const ALLOCATION_COLORS = ['#6366f1', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899'];

export const TodayView: React.FC<Props> = ({
  t,
  lang,
  currency,
  finStartDay,
  displayName,
  coachPersona,
  accounts,
  assets,
  selectedAccountId,
  onSelectAccount,
  transactions,
  commitments,
  onQuickAdd,
  onEditTx,
  onNavigateTab,
  onOpenMoreModule,
  onPayCommitment,
}) => {
  const [accountsExpanded, setAccountsExpanded] = useState(false);
  const [safeDetailsOpen, setSafeDetailsOpen] = useState(false);

  const todayIso = todayIsoDate();
  const ym = todayIso.slice(0, 7);
  const activeAccount =
    accounts.find((a) => a.id === selectedAccountId) ||
    accounts.find((a) => a.isDefault) ||
    accounts[0];

  const safeSpend = activeAccount
    ? calculateDailySafeSpend({
        account: activeAccount,
        transactions,
        commitments,
        todayIso,
        finStartDay,
      })
    : null;

  const altAccount =
    safeSpend && (safeSpend.status === 'over' || safeSpend.status === 'danger')
      ? findAlternativeAccount(
          accounts,
          transactions,
          commitments,
          activeAccount.id,
          todayIso,
          finStartDay,
        )
      : null;

  const totalLiquidBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalAssetsValue = assets.reduce((s, a) => s + a.currentValue, 0);
  const combinedTotal = totalLiquidBalance + totalAssetsValue;
  const monthly = computeMonthlySummary(transactions, ym);

  // 7-day cashflow sparkline points
  const sparkData = useMemo(() => {
    const days: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const iso = shiftIsoDate(todayIso, -i);
      const dayExpense = transactions
        .filter((tx) => tx.date === iso && tx.type === 'expense')
        .reduce((s, tx) => s + tx.amount, 0);
      days.push(dayExpense);
    }
    const maxVal = Math.max(...days, 1);
    const width = 132;
    const height = 38;
    const step = width / Math.max(1, days.length - 1);
    const coords = days.map((v, idx) => {
      const x = Math.round(idx * step);
      const y = Math.round(height - 4 - (v / maxVal) * (height - 10));
      return { x, y };
    });
    const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
    const areaPath = `${linePath} L${width},${height} L0,${height} Z`;
    return { linePath, areaPath, hasActivity: days.some((v) => v > 0) };
  }, [transactions, todayIso]);

  const coachAdvice = generateCoachAdvice({
    persona: coachPersona,
    safeSpend,
    monthlyIncome: monthly.income,
    monthlyExpense: monthly.expense,
    totalLiquid: totalLiquidBalance,
    currency,
    lang,
  });

  const activeLoansAndCommitments = commitments
    .filter((c) => c.status === 'active')
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
    .slice(0, 3);

  const recentTxs = [...transactions]
    .sort((a, b) =>
      b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAtMs - a.createdAtMs,
    )
    .slice(0, 5);

  const groupedRecent = (() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of recentTxs) {
      const arr = map.get(tx.date) || [];
      arr.push(tx);
      map.set(tx.date, arr);
    }
    return [...map.entries()];
  })();

  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t.greetingMorning
      : hour < 17
        ? t.greetingAfternoon
        : hour < 20
          ? t.greetingEvening
          : t.greetingNight;
  const isNight = hour >= 19 || hour < 6;

  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;
  const initialLetter = (displayName || 'M').trim().charAt(0).toUpperCase();

  const safeHeadline =
    safeSpend?.status === 'over' || safeSpend?.status === 'danger'
      ? t.safeOverHeadline
      : safeSpend?.status === 'warn'
        ? t.safeWarnHeadline
        : t.safeOkHeadline;

  const safeDescription = (() => {
    if (!safeSpend) return '';
    if (safeSpend.status === 'danger') return t.safeDangerNote;
    if (safeSpend.status === 'over') {
      const excess = Math.max(0, safeSpend.spentToday - safeSpend.dailyShare);
      const shareStr = formatMoney(safeSpend.dailyShare, currency, lang, {
        compact: true,
        showUnit: false,
      });
      if (excess === 0) {
        return lang === 'fa'
          ? `دقیقاً به اندازه سهم امروز (${shareStr}) خرج کردی؛ بقیه روز رو سبک‌تر برو.`
          : `You hit today's exact share (${shareStr}); keep the rest of the day light.`;
      }
      const excessStr = formatMoney(excess, currency, lang, { compact: true });
      return lang === 'fa'
        ? `${excessStr} بیشتر از سهم امروز (${shareStr}) خرج کردی؛ فردا جبران می‌کنیم.`
        : `You spent ${excessStr} more than today's share (${shareStr}); we'll recover tomorrow.`;
    }
    if (safeSpend.status === 'warn') return t.safeWarnNote;
    return t.safeOkNote;
  })();

  const positiveAccounts = accounts.filter((a) => a.balance > 0);
  const positiveSum = positiveAccounts.reduce((s, a) => s + a.balance, 0);

  // Gauge math for Safe-to-Spend
  const gaugeRadius = 38;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugePct = safeSpend ? Math.min(100, Math.max(0, safeSpend.pct)) : 0;
  const gaugeOffset = gaugeCirc - (gaugePct / 100) * gaugeCirc;
  const gaugeStrokeColor =
    safeSpend?.status === 'over' || safeSpend?.status === 'danger'
      ? '#f43f5e'
      : safeSpend?.status === 'warn'
        ? '#f59e0b'
        : '#10b981';

  return (
    <div className="space-y-6">
      {/* Top Editorial Greeting + Quick Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-[18px] jib-surface flex items-center justify-center text-base font-black text-[#007AFF] dark:text-[#409CFF] shrink-0">
            {initialLetter}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {formatDisplayDate(todayIso, lang, { weekday: true })}
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5 truncate tracking-tight">
              <span>
                {greeting} {displayName}
                {t.dearSuffix ? ` ${t.dearSuffix}` : ''}
              </span>
              {isNight ? (
                <Moon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              )}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {t.todayHeroSubPrompt}
            </p>
          </div>
        </div>

        {/* Liquid Glass Capsule Quick Actions */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => onQuickAdd('expense')}
            className="h-9 px-4 rounded-full backdrop-blur-xl bg-rose-500/14 hover:bg-rose-500/22 text-rose-600 dark:text-rose-300 border border-rose-500/25 shadow-xs text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.97] jib-transition whitespace-nowrap cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.quickExpense}</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd('income')}
            className="h-9 px-4 rounded-full backdrop-blur-xl bg-emerald-500/14 hover:bg-emerald-500/22 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shadow-xs text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.97] jib-transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.quickIncome}</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd('transfer')}
            className="h-9 px-4 rounded-full jib-surface hover:bg-white/85 dark:hover:bg-white/[0.14] text-slate-700 dark:text-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.97] jib-transition whitespace-nowrap cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.quickTransfer}</span>
          </button>
        </div>
      </div>

      {/* Top Row: Balance Hero + Daily Safe-to-Spend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Balance Hero Card */}
        <section className="lg:col-span-5 jib-hero-surface rounded-[28px] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                <CreditCard className="w-4 h-4 text-[#007AFF] dark:text-[#409CFF]" aria-hidden="true" />
                <span>{t.totalAccountsHeading}</span>
              </div>

              <button
                type="button"
                onClick={() => setAccountsExpanded((v) => !v)}
                aria-expanded={accountsExpanded}
                aria-label={t.accountsTitle}
                className="h-7 px-3 rounded-full jib-subtile inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-white/75 dark:hover:bg-white/15 jib-transition cursor-pointer shrink-0"
              >
                <span>{formatDigits(accounts.length, lang)}</span>
                {accountsExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div className="text-3xl sm:text-[32px] font-black tracking-tight tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                {formatMoney(totalLiquidBalance, currency, lang, { showUnit: false })}
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400 ms-1.5">
                  {currency === 'TOMAN'
                    ? lang === 'fa'
                      ? 'تومان'
                      : 'Toman'
                    : currency === 'IRR'
                      ? lang === 'fa'
                        ? 'ریال'
                        : 'IRR'
                      : currency}
                </span>
              </div>
            </div>

            {/* Proportional Account Allocation Bar */}
            {positiveSum > 0 && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span>{t.accountAllocationLabel}</span>
                  <span>{t.cashflowSparkTitle}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden flex gap-0.5">
                      {positiveAccounts.map((acc, idx) => {
                        const pct = Math.max(4, Math.round((acc.balance / positiveSum) * 100));
                        return (
                          <div
                            key={acc.id}
                            title={`${acc.name}: ${formatMoney(acc.balance, currency, lang)}`}
                            style={{
                              width: `${pct}%`,
                              backgroundColor: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
                            }}
                            className="h-full first:rounded-s-full last:rounded-e-full"
                          />
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {positiveAccounts.slice(0, 3).map((acc, idx) => (
                        <span key={acc.id} className="inline-flex items-center gap-1 truncate max-w-[130px]">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length] }}
                          />
                          <span className="truncate">{acc.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 7-Day Expense Velocity Sparkline */}
                  {sparkData.hasActivity && (
                    <svg
                      viewBox="0 0 132 38"
                      className="w-28 h-9 text-indigo-500 dark:text-indigo-400 shrink-0"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="todaySparkFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={sparkData.areaPath} fill="url(#todaySparkFill)" />
                      <path
                        d={sparkData.linePath}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </div>
            )}

            {accountsExpanded && (
              <div className="mt-4 pt-3 border-t jib-divider space-y-1.5">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onSelectAccount(acc.id)}
                    className={`w-full flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl jib-transition cursor-pointer ${
                      acc.id === activeAccount?.id
                        ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-200'
                        : 'hover:bg-slate-100 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="font-bold truncate">{acc.name}</span>
                    <span className="font-extrabold tabular-nums">
                      {formatMoney(acc.balance, currency, lang)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Unboxed Bottom Metric Strip separated by logical hairline divider */}
          <div className="mt-5 pt-4 border-t jib-divider grid grid-cols-2">
            <button
              type="button"
              onClick={() => onOpenMoreModule('networth')}
              className="pe-3 flex items-center gap-2.5 text-start group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/20 jib-transition">
                <Wallet className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.assetsPlusAccountsLabel}
                </div>
                <div className="text-sm font-black tabular-nums text-slate-900 dark:text-white truncate mt-0.5">
                  {formatMoney(combinedTotal, currency, lang, { compact: true, showUnit: false })}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenMoreModule('assets')}
              className="border-s jib-divider ps-4 flex items-center justify-between gap-2 text-start group cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.assetsTitleShort}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-indigo-600 dark:text-indigo-300 group-hover:underline mt-0.5 whitespace-nowrap">
                  {t.addAssetPlusBtn}
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 group-hover:bg-violet-500/20 jib-transition">
                <Gem className="w-4 h-4" aria-hidden="true" />
              </div>
            </button>
          </div>
        </section>

        {/* Daily Safe-to-Spend Card */}
        {safeSpend && (
          <section
            aria-labelledby="safe-spend-heading"
            className="lg:col-span-7 jib-surface rounded-[28px] p-5 sm:p-6 flex flex-col justify-between"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="safe-spend-heading"
                  className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white"
                >
                  {t.safeToSpendTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {formatDigits(safeSpend.daysLeft, lang)} {t.daysLeftToMonthEnd}
                </p>
              </div>

              <div>
                <label htmlFor="safe-account-select" className="sr-only">
                  {t.accountLabel}
                </label>
                <select
                  id="safe-account-select"
                  value={activeAccount.id}
                  onChange={(e) => onSelectAccount(e.target.value)}
                  className="h-9 px-3.5 rounded-full jib-subtile text-xs font-extrabold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF] cursor-pointer"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="text-slate-900 bg-white">
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Precision SVG Radial Budget Gauge + Verdict */}
            <div className="my-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
                  <circle
                    cx="46"
                    cy="46"
                    r={gaugeRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-slate-200 dark:text-white/10"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r={gaugeRadius}
                    fill="none"
                    stroke={gaugeStrokeColor}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-base font-black tabular-nums text-slate-900 dark:text-white leading-none">
                    {formatDigits(gaugePct, lang)}%
                  </div>
                </div>
              </div>

              <div className="text-center sm:text-start flex-1 min-w-0">
                <div
                  className={`text-lg sm:text-xl font-black tracking-tight ${
                    safeSpend.status === 'over' || safeSpend.status === 'danger'
                      ? 'text-rose-600 dark:text-rose-300'
                      : safeSpend.status === 'warn'
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-emerald-600 dark:text-emerald-300'
                  }`}
                >
                  {safeHeadline}
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {safeDescription}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {formatDigits(gaugePct, lang)}% {t.spentPctUsed}
                </p>
              </div>
            </div>

            {/* Unboxed 3-Column Metric Strip */}
            <div className="pt-4 border-t jib-divider grid grid-cols-3">
              <div className="pe-3">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.spentTodayLabel}
                </div>
                <div className="mt-1 text-base sm:text-lg font-black tabular-nums text-slate-900 dark:text-white truncate">
                  {formatMoney(safeSpend.spentToday, currency, lang, {
                    compact: true,
                    showUnit: false,
                  })}
                </div>
              </div>

              <div className="border-s jib-divider px-3">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.dailyShareLabel}
                </div>
                <div className="mt-1 text-base sm:text-lg font-black tabular-nums text-slate-900 dark:text-white truncate">
                  {formatMoney(safeSpend.dailyShare, currency, lang, {
                    compact: true,
                    showUnit: false,
                  })}
                </div>
              </div>

              <div className="border-s jib-divider ps-3">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.remainingTodayLabel}
                </div>
                <div
                  dir={lang === 'en' ? 'ltr' : undefined}
                  className={`mt-1 text-base sm:text-lg font-black tabular-nums truncate ${
                    safeSpend.remainingToday > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatMoney(safeSpend.remainingToday, currency, lang, {
                    compact: true,
                    showUnit: false,
                  })}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t jib-divider flex flex-col items-center">
              <button
                type="button"
                onClick={() => setSafeDetailsOpen((o) => !o)}
                aria-expanded={safeDetailsOpen}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 jib-transition cursor-pointer"
              >
                <span>{safeDetailsOpen ? t.hideDetailsBtn : t.detailsBtn}</span>
                <ChevronIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {safeDetailsOpen && (
                <div className="w-full mt-3 pt-3 border-t jib-divider grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.accountLabel}</div>
                    <div className="font-extrabold tabular-nums mt-0.5 text-slate-900 dark:text-white">
                      {formatMoney(safeSpend.accountBalance, currency, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.incomeLabel} ({t.thisMonthLabel})</div>
                    <div className="font-extrabold tabular-nums mt-0.5 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatMoney(monthly.income, currency, lang, { compact: true })}</span>
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <div className="text-slate-500 dark:text-slate-400">{t.upcomingCommitmentsTitle}</div>
                    <div className="font-extrabold tabular-nums mt-0.5 text-amber-600 dark:text-amber-300 flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatMoney(safeSpend.upcomingCommitments, currency, lang, { compact: true })}</span>
                    </div>
                  </div>

                  {altAccount && (
                    <div className="col-span-2 sm:col-span-3 flex items-center justify-between gap-2 pt-2 border-t jib-divider">
                      <span className="text-slate-600 dark:text-slate-300">
                        {t.suggestedAccountLabel}:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {altAccount.accountName}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectAccount(altAccount.accountId)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
                      >
                        {t.switchAccountBtn}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Middle Row: Financial Coach + Loans / Commitments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Coach Card */}
        <section className="lg:col-span-5 jib-surface rounded-[28px] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[16px] bg-amber-400/18 border border-amber-400/35 flex items-center justify-center text-xl shrink-0">
                  <span aria-hidden="true">{coachAdvice.avatar}</span>
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white">
                    {coachAdvice.name}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {coachAdvice.role}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenMoreModule('coach')}
                className="text-xs font-extrabold text-[#007AFF] dark:text-[#409CFF] hover:underline whitespace-nowrap cursor-pointer"
              >
                {t.moduleCoach}
              </button>
            </div>

            <blockquote className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
              “{coachAdvice.message}”
            </blockquote>
          </div>

          <div className="mt-5 pt-3.5 border-t jib-divider flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              {t.monthlyOverviewTitle}
            </span>
            <div className="flex items-center gap-3 tabular-nums font-bold">
              <span className="text-emerald-600 dark:text-emerald-400">
                +{formatMoney(monthly.income, currency, lang, { compact: true, showUnit: false })}
              </span>
              <span className="text-slate-300 dark:text-white/20">/</span>
              <span className="text-rose-600 dark:text-rose-400">
                −{formatMoney(monthly.expense, currency, lang, { compact: true, showUnit: false })}
              </span>
            </div>
          </div>
        </section>

        {/* Loans / Commitments Unified Card */}
        <section className="lg:col-span-7 jib-surface rounded-[28px] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b jib-divider">
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              {t.loansSectionTitle}
            </h2>
            <button
              type="button"
              onClick={() => onOpenMoreModule('commitments')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              <span>{t.viewAll}</span>
              <ChevronIcon className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {activeLoansAndCommitments.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 my-auto">
              {t.noUpcomingCommitments}
            </div>
          ) : (
            <div className="divide-y jib-divider flex-1">
              {activeLoansAndCommitments.map((com) => {
                const remaining = Math.max(0, com.totalAmount - com.paidAmount);
                const settledPct =
                  com.totalAmount > 0
                    ? Math.min(100, Math.round((com.paidAmount / com.totalAmount) * 100))
                    : 0;
                const daysLeft = Math.max(0, daysUntilDate(todayIso, com.nextDueDate));

                return (
                  <div key={com.id} className="py-3.5 first:pt-3 last:pb-0 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                          <Landmark className="w-4.5 h-4.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                            {com.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300">
                              <Bell className="w-3 h-3 shrink-0" aria-hidden="true" />
                              {formatDigits(daysLeft, lang)} {t.daysUntilDue}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500">·</span>
                            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                              {t.monthlyPaymentLabel}{' '}
                              {formatMoney(com.installmentAmount, currency, lang, {
                                compact: true,
                                showUnit: false,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-end">
                          <div className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
                            {formatMoney(remaining, currency, lang, {
                              compact: true,
                              showUnit: false,
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() => onPayCommitment(com)}
                            className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
                          >
                            {com.kind === 'receivable' ? t.receivePaymentBtn : t.payInstallmentBtn}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-500 dark:bg-indigo-400"
                          style={{ width: `${Math.max(4, settledPct)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {formatDigits(settledPct, lang)}% {t.settledPctLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Section: Banking-Grade Recent Transactions Ledger */}
      <section className="jib-surface rounded-[28px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 pb-3 border-b jib-divider">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            {t.recentTransactionsTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('tx')}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#007AFF] dark:text-[#409CFF] hover:underline cursor-pointer"
          >
            <span>{t.viewAll}</span>
            <ChevronIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {groupedRecent.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.noTransactionsSubtitle}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {groupedRecent.map(([date, dayTxs]) => (
              <div key={date} className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums px-1">
                  {formatNumericDate(date, lang)}
                </div>
                <ul className="divide-y jib-divider">
                  {dayTxs.map((tx) => {
                    const cat = getCategoryById(tx.categoryId);
                    const acc = accounts.find((a) => a.id === tx.accountId);
                    const signedAmount = tx.type === 'expense' ? -tx.amount : tx.amount;
                    return (
                      <li key={tx.id}>
                        <button
                          type="button"
                          onClick={() => onEditTx(tx)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-start hover:bg-white/55 dark:hover:bg-white/[0.05] rounded-2xl px-2.5 -mx-2.5 jib-transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `${cat.color}1e`, color: cat.color }}
                            >
                              <CategoryIcon name={cat.iconName} className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {tx.note || (lang === 'fa' ? cat.labelFa : cat.labelEn)}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                                {lang === 'fa' ? cat.labelFa : cat.labelEn}
                                {acc ? ` · ${acc.name}` : ''}
                                {' · '}
                                {formatTimeFromMs(tx.createdAtMs, lang)}
                              </div>
                            </div>
                          </div>

                          <span
                            dir={lang === 'en' ? 'ltr' : undefined}
                            className={`text-sm font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                              tx.type === 'income'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : tx.type === 'expense'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {formatMoney(signedAmount, currency, lang, {
                              signed: tx.type !== 'transfer',
                            })}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
