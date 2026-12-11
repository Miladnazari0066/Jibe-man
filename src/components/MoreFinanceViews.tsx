import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Check,
  CreditCard,
  Gem,
  LogOut,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Account,
  AccountType,
  Asset,
  AssetKind,
  CheckItem,
  CoachPersonaId,
  Commitment,
  CurrencyCode,
  MoreSubView,
  SavingsGoal,
  ThemeMode,
  Transaction,
  UserPreferences,
} from '../types/finance';
import {
  computeCategoryBreakdown,
  computeMonthlySummary,
  computeNetWorth,
  formatDigits,
  formatMoney,
  formatYearMonth,
  generateCoachAdvice,
  parseAmountInput,
  shiftYearMonth,
  todayIsoDate,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

export interface FinanceViewsProps {
  t: Translations;
  subView: MoreSubView;
  onChangeSubView: (view: MoreSubView) => void;
  preferences: UserPreferences;
  onUpdatePreferences: (next: Partial<UserPreferences>) => void;
  accounts: Account[];
  assets: Asset[];
  goals: SavingsGoal[];
  commitments: Commitment[];
  checks: CheckItem[];
  transactions: Transaction[];
  onSaveAccount: (acc: Omit<Account, 'id'>, existingId?: string) => void;
  onSetDefaultAccount: (accountId: string) => void;
  onSaveAsset: (asset: Omit<Asset, 'id'>, existingId?: string) => void;
  onDeleteAsset: (assetId: string) => void;
  onResetDemo: () => void;
  onSignOut: () => void;
  isCloudUser: boolean;
}

export const MoreFinanceViews: React.FC<FinanceViewsProps> = ({
  t,
  subView,
  onChangeSubView,
  preferences,
  onUpdatePreferences,
  accounts,
  assets,
  goals,
  commitments,
  checks,
  transactions,
  onSaveAccount,
  onSetDefaultAccount,
  onSaveAsset,
  onDeleteAsset,
  onResetDemo,
  onSignOut,
  isCloudUser,
}) => {
  const { lang, currency, theme, finStartDay, coachPersona, displayName } = preferences;
  const BackIcon = lang === 'fa' ? ArrowRight : ArrowLeft;
  const todayIso = todayIsoDate();
  const currentYm = todayIso.slice(0, 7);

  // Account form state
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accBal, setAccBal] = useState('');
  const [accError, setAccError] = useState('');
  const [editBalMap, setEditBalMap] = useState<Record<string, string>>({});

  // Asset form state
  const [assetKind, setAssetKind] = useState<AssetKind>('gold');
  const [assetTitle, setAssetTitle] = useState('');
  const [assetQty, setAssetQty] = useState('');
  const [assetVal, setAssetVal] = useState('');
  const [assetError, setAssetError] = useState('');

  // Profile state
  const [draftName, setDraftName] = useState(displayName);
  const [confirmReset, setConfirmReset] = useState(false);

  const inputClass =
    'h-11 rounded-2xl jib-subtile px-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]';

  const SubHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <div className="flex items-start gap-3 mb-5">
      <button
        type="button"
        onClick={() => onChangeSubView('hub')}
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

  // 1. Accounts
  if (subView === 'accounts') {
    const nw = computeNetWorth(accounts, goals, commitments, assets, checks);

    const handleAddAccount = (e: React.FormEvent) => {
      e.preventDefault();
      if (!accName.trim()) {
        setAccError(t.errRequiredField);
        return;
      }
      setAccError('');
      onSaveAccount({
        name: accName.trim(),
        type: accType,
        icon: accType === 'cash' ? 'wallet' : accType === 'card' ? 'card' : 'landmark',
        balance: parseAmountInput(accBal),
        isDefault: accounts.length === 0,
      });
      setAccName('');
      setAccBal('');
    };

    return (
      <div className="space-y-5">
        <SubHeader title={t.accountsTitle} />

        <section className="jib-surface rounded-[28px] p-5 sm:p-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.liquidAssets}
          </div>
          <div className="mt-1.5 text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {formatMoney(nw.liquidTotal, currency, lang)}
          </div>
        </section>

        <form onSubmit={handleAddAccount} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.newAccountBtn}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={accName}
              onChange={(e) => setAccName(e.target.value)}
              placeholder={t.accountNameLabel}
              aria-label={t.accountNameLabel}
              className={inputClass}
            />
            <select
              value={accType}
              onChange={(e) => setAccType(e.target.value as AccountType)}
              aria-label={t.accountTypeLabel}
              className={inputClass}
            >
              <option value="card">{t.typeCard}</option>
              <option value="bank">{t.typeBank}</option>
              <option value="cash">{t.typeCash}</option>
              <option value="savings">{t.typeSavings}</option>
            </select>
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={accBal}
              onChange={(e) => setAccBal(e.target.value)}
              placeholder={t.initialBalanceLabel}
              aria-label={t.initialBalanceLabel}
              className={`${inputClass} font-mono-num`}
            />
            <button
              type="submit"
              className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>
          {accError && <p className="text-xs font-bold text-rose-500">{accError}</p>}
        </form>

        <div className="space-y-3">
          {accounts.map((acc) => {
            const draftVal = editBalMap[acc.id] ?? '';
            return (
              <div
                key={acc.id}
                className="jib-surface rounded-[28px] p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                    <CategoryIcon name={acc.icon} className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-slate-900 dark:text-white">
                      {acc.name}
                      {acc.isDefault && (
                        <span className="ms-2 text-xs font-bold text-indigo-600 dark:text-indigo-300">
                          · {t.defaultBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-black tabular-nums mt-0.5 text-slate-800 dark:text-slate-200">
                      {formatMoney(acc.balance, currency, lang)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    value={draftVal}
                    onChange={(e) =>
                      setEditBalMap((m) => ({ ...m, [acc.id]: e.target.value }))
                    }
                    placeholder={t.initialBalanceLabel}
                    aria-label={`${t.adjustBalanceBtn} ${acc.name}`}
                    className={`w-36 h-10 rounded-2xl jib-subtile px-3 text-xs font-mono-num`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextBal = parseAmountInput(draftVal);
                      if (draftVal.trim()) {
                        onSaveAccount({ ...acc, balance: nextBal }, acc.id);
                        setEditBalMap((m) => ({ ...m, [acc.id]: '' }));
                      }
                    }}
                    className="h-10 px-3.5 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                  >
                    {t.adjustBalanceBtn}
                  </button>
                  {!acc.isDefault && (
                    <button
                      type="button"
                      onClick={() => onSetDefaultAccount(acc.id)}
                      className="h-10 px-3.5 rounded-xl jib-subtile text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {t.setDefaultBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Assets ("دارایی‌ها")
  if (subView === 'assets') {
    const kindLabels: Record<AssetKind, string> = {
      gold: t.assetKindGold,
      currency: t.assetKindCurrency,
      stock: t.assetKindStock,
      vehicle: t.assetKindVehicle,
      property: t.assetKindProperty,
      other: t.assetKindOther,
    };
    const totalAssets = assets.reduce((s, a) => s + a.currentValue, 0);

    const handleAssetSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const val = parseAmountInput(assetVal);
      if (!assetTitle.trim() || val <= 0) {
        setAssetError(t.errInvalidAmount);
        return;
      }
      setAssetError('');
      onSaveAsset({
        kind: assetKind,
        title: assetTitle.trim(),
        quantityLabel: assetQty.trim(),
        currentValue: val,
        updatedDate: todayIso,
      });
      setAssetTitle('');
      setAssetQty('');
      setAssetVal('');
    };

    return (
      <div className="space-y-5">
        <SubHeader title={t.assetsTitle} subtitle={t.assetsSubtitle} />

        <section className="jib-surface rounded-[28px] p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.nonLiquidAssets}
          </div>
          <div className="mt-1.5 text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {formatMoney(totalAssets, currency, lang)}
          </div>
        </section>

        <form onSubmit={handleAssetSubmit} className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.newAssetBtn}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={assetKind}
              onChange={(e) => setAssetKind(e.target.value as AssetKind)}
              aria-label={t.assetsTitle}
              className={inputClass}
            >
              {Object.entries(kindLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={assetTitle}
              onChange={(e) => setAssetTitle(e.target.value)}
              placeholder={t.titleLabel}
              aria-label={t.titleLabel}
              className={inputClass}
            />
            <input
              type="text"
              value={assetQty}
              onChange={(e) => setAssetQty(e.target.value)}
              placeholder={t.assetQuantityLabel}
              aria-label={t.assetQuantityLabel}
              className={inputClass}
            />
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={assetVal}
              onChange={(e) => setAssetVal(e.target.value)}
              placeholder={t.assetValueLabel}
              aria-label={t.assetValueLabel}
              className={`${inputClass} font-mono-num`}
            />
            <button
              type="submit"
              className="h-11 rounded-xl jib-liquid-cta text-white text-xs font-extrabold cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>
          {assetError && <p className="text-xs font-bold text-rose-500">{assetError}</p>}
        </form>

        {assets.length === 0 ? (
          <div className="jib-surface rounded-[28px] p-8 text-center">
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              {t.noAssetsTitle}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.noAssetsDesc}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {assets.map((ast) => (
              <div
                key={ast.id}
                className="jib-surface rounded-[28px] p-5 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-500 flex items-center justify-center shrink-0">
                    <Gem className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {ast.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {kindLabels[ast.kind]}
                      {ast.quantityLabel ? ` · ${ast.quantityLabel}` : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(ast.currentValue, currency, lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteAsset(ast.id)}
                    aria-label={`${t.deleteBtn} ${ast.title}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 3. Net Worth ("ارزش خالص")
  if (subView === 'networth') {
    const nw = computeNetWorth(accounts, goals, commitments, assets, checks);
    const items = [
      { label: t.liquidAssets, value: nw.liquidTotal, tone: 'text-indigo-500' },
      { label: t.nonLiquidAssets, value: nw.assetsTotal, tone: 'text-violet-500' },
      { label: t.savingsTotal, value: nw.savingsGoalsTotal, tone: 'text-amber-500' },
      { label: t.receivablesTotal, value: nw.receivablesTotal, tone: 'text-emerald-500' },
      { label: t.liabilitiesTotal, value: -nw.liabilitiesTotal, tone: 'text-rose-500' },
    ];

    return (
      <div className="space-y-5">
        <SubHeader title={t.netWorthTitle} subtitle={t.moduleNetWorthDesc} />

        <section className="jib-hero-surface rounded-[28px] p-6 text-center">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.netWorthTitle}
          </div>
          <div className="mt-2 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
            {formatMoney(nw.netWorth, currency, lang)}
          </div>
        </section>

        <div className="jib-surface rounded-[28px] divide-y jib-divider overflow-hidden">
          {items.map((item) => (
            <div key={item.label} className="px-5 py-4 flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {item.label}
              </span>
              <span
                dir={lang === 'en' ? 'ltr' : undefined}
                className={`text-sm font-black tabular-nums ${item.tone}`}
              >
                {formatMoney(item.value, currency, lang, { signed: item.value !== 0 })}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. Compare Months ("مقایسه ماه‌ها")
  if (subView === 'compare') {
    const prevYm = shiftYearMonth(currentYm, -1);
    const curSum = computeMonthlySummary(transactions, currentYm);
    const prevSum = computeMonthlySummary(transactions, prevYm);
    const curCats = computeCategoryBreakdown(transactions, [], currentYm);
    const prevCatMap = new Map(
      computeCategoryBreakdown(transactions, [], prevYm).map((c) => [c.categoryId, c.spent]),
    );

    return (
      <div className="space-y-5">
        <SubHeader title={t.compareTitle} subtitle={t.compareSubtitle} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="jib-surface rounded-[28px] p-5 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300">
              {t.thisMonthLabel} · {formatYearMonth(currentYm, lang)}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{t.incomeLabel}</span>
              <span className="font-black text-emerald-500 tabular-nums">
                {formatMoney(curSum.income, currency, lang)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{t.expenseLabel}</span>
              <span className="font-black text-rose-500 tabular-nums">
                {formatMoney(curSum.expense, currency, lang)}
              </span>
            </div>
          </div>

          <div className="jib-surface rounded-[28px] p-5 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t.lastMonthLabel} · {formatYearMonth(prevYm, lang)}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{t.incomeLabel}</span>
              <span className="font-black text-emerald-500 tabular-nums">
                {formatMoney(prevSum.income, currency, lang)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{t.expenseLabel}</span>
              <span className="font-black text-rose-500 tabular-nums">
                {formatMoney(prevSum.expense, currency, lang)}
              </span>
            </div>
          </div>
        </div>

        <section className="jib-surface rounded-[28px] p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <BarChart2 className="w-4 h-4 text-indigo-500" aria-hidden="true" />
            <span>{t.categoryBreakdownTitle}</span>
          </div>
          {curCats.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.noDataPeriod}</p>
          ) : (
            <div className="space-y-3">
              {curCats.map((row) => {
                const cat = getCategoryById(row.categoryId);
                const prevSpent = prevCatMap.get(row.categoryId) || 0;
                return (
                  <div key={row.categoryId} className="jib-subtile rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-sm font-bold text-slate-900 dark:text-white">
                      <span>{lang === 'fa' ? cat.labelFa : cat.labelEn}</span>
                      <span className="tabular-nums">
                        {formatMoney(row.spent, currency, lang, { compact: true })}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {t.lastMonthLabel}:{' '}
                      {formatMoney(prevSpent, currency, lang, { compact: true })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // 5. Coach Personality ("شخصیت و لحن")
  if (subView === 'coach') {
    const personas: CoachPersonaId[] = ['parsa', 'dara', 'sara', 'strict'];

    return (
      <div className="space-y-5">
        <SubHeader title={t.coachTitle} subtitle={t.coachSubtitle} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {personas.map((id) => {
            const preview = generateCoachAdvice({
              persona: id,
              safeSpend: null,
              monthlyIncome: 50_000_000,
              monthlyExpense: 18_000_000,
              totalLiquid: 36_000_000,
              currency,
              lang,
            });
            const selected = coachPersona === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdatePreferences({ coachPersona: id })}
                aria-pressed={selected}
                className={`jib-surface rounded-[28px] p-5 text-start space-y-3 transition-all cursor-pointer ${
                  selected ? 'ring-2 ring-indigo-500' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-full bg-amber-400/20 flex items-center justify-center text-xl">
                      {preview.avatar}
                    </span>
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {preview.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {preview.role}
                      </div>
                    </div>
                  </div>
                  {selected && (
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {preview.message}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 6. Profile & Settings
  return (
    <div className="space-y-5">
      <SubHeader title={t.profileTitle} />

      <div className="jib-surface rounded-[28px] divide-y divide-slate-200/70 dark:divide-white/10 shadow-sm">
        <div className="p-5 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="pref-name" className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.displayNameLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="pref-name"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="h-10 rounded-2xl jib-subtile px-3 text-sm font-bold text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                if (draftName.trim()) {
                  onUpdatePreferences({ displayName: draftName.trim() });
                }
              }}
              className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.languageLabel}
          </div>
          <LanguageSwitcher
            lang={lang}
            onChange={(l) => onUpdatePreferences({ lang: l })}
            ariaLabel={t.langSwitchLabel}
          />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            {t.themeLabel}
          </div>
          <div className="inline-flex p-1 rounded-full jib-subtile">
            {(
              [
                ['light', t.themeLight],
                ['dark', t.themeDark],
              ] as Array<[ThemeMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdatePreferences({ theme: mode })}
                aria-pressed={theme === mode}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold jib-transition cursor-pointer ${
                  theme === mode
                    ? 'bg-white/95 dark:bg-white/[0.18] text-[#007AFF] dark:text-[#409CFF] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <label
            htmlFor="pref-currency"
            className="text-sm font-extrabold text-slate-900 dark:text-white"
          >
            {t.currencyLabel}
          </label>
          <select
            id="pref-currency"
            value={currency}
            onChange={(e) => onUpdatePreferences({ currency: e.target.value as CurrencyCode })}
            className="h-10 rounded-2xl jib-subtile px-3 text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
          >
            <option value="TOMAN">TOMAN · تومان</option>
            <option value="IRR">IRR · ریال</option>
            <option value="USD">USD · $</option>
            <option value="EUR">EUR · €</option>
          </select>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <label
              htmlFor="pref-finstart"
              className="text-sm font-extrabold text-slate-900 dark:text-white block"
            >
              {t.finStartDayLabel}
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.finStartDayDesc}
            </p>
          </div>
          <input
            id="pref-finstart"
            type="number"
            min={1}
            max={28}
            dir="ltr"
            value={finStartDay}
            onChange={(e) => {
              const day = Math.max(1, Math.min(28, Math.round(Number(e.target.value) || 1)));
              onUpdatePreferences({ finStartDay: day });
            }}
            className="w-20 h-10 rounded-2xl jib-subtile px-3 text-center text-sm font-mono-num font-bold text-slate-900 dark:text-white"
          />
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-3">
          <PWAInstallButton t={t} />
          <div className="flex flex-wrap items-center gap-2 ms-auto">
            {!isCloudUser &&
              (confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    {t.resetDemoBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-xl jib-subtile text-xs font-bold cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetDemoBtn}</span>
                </button>
              ))}

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
