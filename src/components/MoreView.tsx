import React, { useState } from 'react';
import {
  BarChart2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Gauge,
  Gem,
  Moon,
  PieChart,
  PiggyBank,
  RotateCcw,
  Smile,
  Sun,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  Account,
  Asset,
  Budget,
  CheckItem,
  Commitment,
  MoreSubView,
  SavingsGoal,
  SharedEntry,
  SharedPocket,
  Transaction,
  UserPreferences,
} from '../types/finance';
import { formatMoney } from '../utils/finance';
import { MoreFinanceViews } from './MoreFinanceViews';
import { MorePlanningViews } from './MorePlanningViews';

interface Props {
  t: Translations;
  subView: MoreSubView;
  onChangeSubView: (view: MoreSubView) => void;
  preferences: UserPreferences;
  onUpdatePreferences: (next: Partial<UserPreferences>) => void;
  accounts: Account[];
  assets: Asset[];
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
  onSaveAccount: (acc: Omit<Account, 'id'>, existingId?: string) => void;
  onSetDefaultAccount: (accountId: string) => void;
  onSaveAsset: (asset: Omit<Asset, 'id'>, existingId?: string) => void;
  onDeleteAsset: (assetId: string) => void;
  onResetDemo: () => void;
  onSignOut: () => void;
  isCloudUser: boolean;
}

const PLANNING_VIEWS: Set<MoreSubView> = new Set([
  'jibema',
  'budgets',
  'goals',
  'handbrake',
  'inflation',
  'savings',
  'commitments',
  'checks',
]);

export const MoreView: React.FC<Props> = (props) => {
  const {
    t,
    subView,
    onChangeSubView,
    preferences,
    onUpdatePreferences,
    accounts,
    assets,
    onResetDemo,
    isCloudUser,
  } = props;
  const { lang, currency, theme, displayName } = preferences;
  const [confirmReset, setConfirmReset] = useState(false);

  if (subView !== 'hub') {
    if (PLANNING_VIEWS.has(subView)) {
      return <MorePlanningViews {...props} />;
    }
    return <MoreFinanceViews {...props} />;
  }

  const RowChevron = lang === 'fa' ? ChevronLeft : ChevronRight;
  const initialLetter = (displayName || 'M').trim().charAt(0).toUpperCase();
  const liquidPlusAssets =
    accounts.reduce((s, a) => s + a.balance, 0) +
    assets.reduce((s, a) => s + a.currentValue, 0);

  const HubSection = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <section className="space-y-2.5">
      <div className="flex items-center gap-3 px-1">
        <h2 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 tracking-wide">
          {title}
        </h2>
        <span className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.07]" aria-hidden="true" />
      </div>
      <div className="jib-surface rounded-[28px] overflow-hidden divide-y jib-divider">
        {children}
      </div>
    </section>
  );

  const HubRow = ({
    title,
    desc,
    icon,
    iconBg,
    badge,
    onClick,
  }: {
    title: string;
    desc: string;
    icon: React.ReactNode;
    iconBg: string;
    badge?: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-white/60 dark:hover:bg-white/[0.06] jib-transition cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            {title}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {desc}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {badge && (
          <span className="px-2.5 py-1 rounded-full jib-subtile text-xs font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">
            {badge}
          </span>
        )}
        <RowChevron className="w-4 h-4 text-slate-400" aria-hidden="true" />
      </div>
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Executive Liquid Glass Profile Header Card */}
      <button
        type="button"
        onClick={() => onChangeSubView('profile')}
        className="w-full jib-hero-surface rounded-[28px] p-5 flex items-center justify-between gap-4 text-start hover:border-[#0A84FF]/40 jib-transition cursor-pointer"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-13 h-13 rounded-[18px] jib-subtile flex items-center justify-center text-lg font-black text-[#007AFF] dark:text-[#409CFF] shrink-0">
            {initialLetter}
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate tracking-tight">
              {displayName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.profileSubtitle}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block text-end">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {t.assetsPlusAccountsLabel}
            </div>
            <div className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
              {formatMoney(liquidPlusAssets, currency, lang, { compact: true })}
            </div>
          </div>
          <RowChevron className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>
      </button>

      {/* Desktop 2-column balanced layout for modules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Group 1: با هم */}
          <HubSection title={t.groupTogether}>
            <HubRow
              title={t.moduleJibema}
              desc={t.moduleJibemaDesc}
              icon={<Users className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-indigo-500/12 text-indigo-600 dark:text-indigo-300"
              onClick={() => onChangeSubView('jibema')}
            />
          </HubSection>

          {/* Group 2: برنامه‌ریزی */}
          <HubSection title={t.groupPlanning}>
            <HubRow
              title={t.moduleBudgets}
              desc={t.moduleBudgetsDesc}
              icon={<PieChart className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-amber-500/12 text-amber-500"
              onClick={() => onChangeSubView('budgets')}
            />
            <HubRow
              title={t.moduleGoals}
              desc={t.moduleGoalsDesc}
              icon={<Target className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-rose-500/12 text-rose-500"
              onClick={() => onChangeSubView('goals')}
            />
            <HubRow
              title={t.moduleHandbrake}
              desc={t.moduleHandbrakeDesc}
              icon={<Gauge className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-orange-500/12 text-orange-500"
              onClick={() => onChangeSubView('handbrake')}
            />
            <HubRow
              title={t.moduleInflation}
              desc={t.moduleInflationDesc}
              icon={<TrendingUp className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-violet-500/12 text-violet-500"
              onClick={() => onChangeSubView('inflation')}
            />
            <HubRow
              title={t.moduleSavings}
              desc={t.moduleSavingsDesc}
              icon={<PiggyBank className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-emerald-500/12 text-emerald-500"
              onClick={() => onChangeSubView('savings')}
            />
            <HubRow
              title={t.moduleCommitments}
              desc={t.moduleCommitmentsDesc}
              icon={<CalendarClock className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-sky-500/12 text-sky-500"
              onClick={() => onChangeSubView('commitments')}
            />
            <HubRow
              title={t.moduleChecks}
              desc={t.moduleChecksDesc}
              icon={<FileCheck2 className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-teal-500/12 text-teal-500"
              onClick={() => onChangeSubView('checks')}
            />
          </HubSection>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Group 3: وضعیت مالی */}
          <HubSection title={t.groupFinancialStatus}>
            <HubRow
              title={t.moduleAccounts}
              desc={t.moduleAccountsDesc}
              icon={<CreditCard className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-indigo-500/12 text-indigo-500"
              badge={formatMoney(liquidPlusAssets, currency, lang, {
                compact: true,
                showUnit: false,
              })}
              onClick={() => onChangeSubView('accounts')}
            />
            <HubRow
              title={t.moduleAssets}
              desc={t.moduleAssetsDesc}
              icon={<Gem className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-amber-500/12 text-amber-500"
              onClick={() => onChangeSubView('assets')}
            />
            <HubRow
              title={t.moduleNetWorth}
              desc={t.moduleNetWorthDesc}
              icon={<Wallet className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-emerald-500/12 text-emerald-500"
              onClick={() => onChangeSubView('networth')}
            />
            <HubRow
              title={t.moduleCompare}
              desc={t.moduleCompareDesc}
              icon={<BarChart2 className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-sky-500/12 text-sky-500"
              onClick={() => onChangeSubView('compare')}
            />
          </HubSection>

          {/* Group 4: شخصی‌سازی */}
          <HubSection title={t.groupPersonalization}>
            <HubRow
              title={t.moduleCoach}
              desc={t.moduleCoachDesc}
              icon={<Smile className="w-5 h-5" aria-hidden="true" />}
              iconBg="bg-amber-500/12 text-amber-500"
              onClick={() => onChangeSubView('coach')}
            />

            {/* Inline Theme Toggle Switch */}
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/12 text-indigo-400 flex items-center justify-center shrink-0">
                  {theme === 'dark' ? (
                    <Moon className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Sun className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {t.moduleThemeRow}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {t.moduleThemeRowDesc}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={theme === 'dark'}
                aria-label={t.moduleThemeRow}
                onClick={() =>
                  onUpdatePreferences({ theme: theme === 'dark' ? 'light' : 'dark' })
                }
                className={`w-13 h-7 rounded-full p-1 jib-transition flex items-center shrink-0 cursor-pointer ${
                  theme === 'dark' ? 'bg-[#0A84FF] justify-end' : 'bg-slate-300/80 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center text-[#007AFF]">
                  {theme === 'dark' ? (
                    <Moon className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Sun className="w-3 h-3" aria-hidden="true" />
                  )}
                </span>
              </button>
            </div>

            {/* Reset Data Row */}
            {!isCloudUser && (
              <div className="px-4 sm:px-5 py-3.5">
                {confirmReset ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold text-rose-500">{t.resetDemoConfirm}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetDemo();
                          setConfirmReset(false);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {t.resetDemoBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 rounded-xl jib-subtile text-xs font-bold cursor-pointer"
                      >
                        {t.cancelBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full flex items-center justify-between gap-3 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/12 text-rose-500 flex items-center justify-center shrink-0">
                        <RotateCcw className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-rose-500 truncate">
                          {t.moduleResetRow}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {t.moduleResetRowDesc}
                        </div>
                      </div>
                    </div>
                    <RowChevron className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </HubSection>
        </div>
      </div>
    </div>
  );
};
