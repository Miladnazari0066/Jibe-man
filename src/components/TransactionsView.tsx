import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, ReceiptText, RotateCcw, Search, Trash2 } from 'lucide-react';
import { CATEGORIES, getCategoryById } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionType,
} from '../types/finance';
import {
  exportTransactionsCsv,
  filterTransactions,
  formatDigits,
  formatMoney,
  formatNumericDate,
  formatTimeFromMs,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  t: Translations;
  lang: Language;
  currency: CurrencyCode;
  accounts: Account[];
  transactions: Transaction[];
  onAddNew: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onToast: (msg: string) => void;
}

export const TransactionsView: React.FC<Props> = ({
  t,
  lang,
  currency,
  accounts,
  transactions,
  onAddNew,
  onEdit,
  onDelete,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');

  const filtered = useMemo(
    () =>
      filterTransactions(transactions, {
        query,
        type: typeFilter,
        categoryId: categoryFilter,
        accountId: accountFilter,
      }),
    [transactions, query, typeFilter, categoryFilter, accountFilter],
  );

  const summary = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') inflow += tx.amount;
      if (tx.type === 'expense') outflow += tx.amount;
    }
    return { count: filtered.length, inflow, outflow };
  }, [filtered]);

  const hasActiveFilters =
    query.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    accountFilter !== 'all';

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const list = groups.get(tx.date) || [];
      list.push(tx);
      groups.set(tx.date, list);
    }
    return [...groups.entries()];
  }, [filtered]);

  const handleExportCsv = () => {
    const csv = exportTransactionsCsv(
      filtered,
      accounts,
      (id) => {
        const cat = getCategoryById(id);
        return lang === 'fa' ? cat.labelFa : cat.labelEn;
      },
      lang,
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jibeman-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(t.toastCsvExported);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] jib-surface text-[#007AFF] dark:text-[#409CFF] flex items-center justify-center shrink-0">
            <ReceiptText className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {t.transactionsTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full jib-surface text-xs font-extrabold text-slate-800 dark:text-slate-100 hover:bg-white/90 dark:hover:bg-white/[0.14] disabled:opacity-50 jib-transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full jib-liquid-cta text-white text-xs font-extrabold jib-transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.newTransaction}</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <section className="jib-surface rounded-[28px] p-4 sm:p-5 space-y-3.5">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-full jib-subtile">
          {(
            [
              ['all', t.filterAll],
              ['expense', t.filterExpense],
              ['income', t.filterIncome],
              ['transfer', t.filterTransfer],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTypeFilter(key)}
              aria-pressed={typeFilter === key}
              className={`py-2 rounded-full text-xs font-extrabold jib-transition whitespace-nowrap cursor-pointer ${
                typeFilter === key
                  ? 'bg-white/95 dark:bg-white/[0.18] text-[#007AFF] dark:text-[#409CFF] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/20'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-6 relative flex items-center">
            <Search
              className="w-4 h-4 text-slate-400 absolute start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="tx-search" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <input
              id="tx-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 rounded-2xl jib-subtile ps-10 pe-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tx-cat-filter" className="sr-only">
              {t.categoryLabel}
            </label>
            <select
              id="tx-cat-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-10 rounded-2xl jib-subtile px-3 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0A84FF] cursor-pointer"
            >
              <option value="all">{t.allCategories}</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'fa' ? c.labelFa : c.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tx-acc-filter" className="sr-only">
              {t.accountLabel}
            </label>
            <select
              id="tx-acc-filter"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="w-full h-10 rounded-2xl jib-subtile px-3 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0A84FF] cursor-pointer"
            >
              <option value="all">{t.allAccounts}</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Filtered Summary Strip */}
        <div className="pt-3.5 border-t jib-divider flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.txCountLabel}
              </span>
              <div className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
                {formatDigits(summary.count, lang)}
              </div>
            </div>
            <div className="border-s jib-divider ps-5 sm:ps-7">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.totalInflowLabel}
              </span>
              <div className="text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatMoney(summary.inflow, currency, lang, { compact: true })}
              </div>
            </div>
            <div className="border-s jib-divider ps-5 sm:ps-7">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.totalOutflowLabel}
              </span>
              <div className="text-sm font-black tabular-nums text-rose-600 dark:text-rose-400">
                {formatMoney(summary.outflow, currency, lang, { compact: true })}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTypeFilter('all');
                setCategoryFilter('all');
                setAccountFilter('all');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.clearFiltersBtn}</span>
            </button>
          )}
        </div>
      </section>

      {/* Day-Grouped Ledger */}
      {groupedByDate.length === 0 ? (
        <div className="jib-surface rounded-[28px] p-10 text-center">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            {t.noTransactionsTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t.noTransactionsSubtitle}
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full jib-liquid-cta text-white text-xs font-extrabold jib-transition cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addFirstTx}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([date, dayTxs]) => {
            const dayNet = dayTxs.reduce((s, item) => {
              if (item.type === 'income') return s + item.amount;
              if (item.type === 'expense') return s - item.amount;
              return s;
            }, 0);

            return (
              <section key={date} className="space-y-2">
                <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">{formatNumericDate(date, lang)}</span>
                  <span
                    dir={lang === 'en' ? 'ltr' : undefined}
                    className={`tabular-nums ${
                      dayNet > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : dayNet < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : ''
                    }`}
                  >
                    {formatMoney(dayNet, currency, lang, { signed: dayNet !== 0 })}
                  </span>
                </div>

                <ul className="jib-surface rounded-[28px] divide-y jib-divider overflow-hidden">
                  {dayTxs.map((tx) => {
                    const cat = getCategoryById(tx.categoryId);
                    const acc = accounts.find((a) => a.id === tx.accountId);
                    const toAcc = tx.toAccountId
                      ? accounts.find((a) => a.id === tx.toAccountId)
                      : null;
                    const titleText = tx.note || (lang === 'fa' ? cat.labelFa : cat.labelEn);

                    return (
                      <li
                        key={tx.id}
                        className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/55 dark:hover:bg-white/[0.05] jib-transition"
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
                              {titleText}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums mt-0.5">
                              {lang === 'fa' ? cat.labelFa : cat.labelEn}
                              {acc ? ` · ${acc.name}` : ''}
                              {toAcc ? ` → ${toAcc.name}` : ''}
                              {' · '}
                              {formatTimeFromMs(tx.createdAtMs, lang)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                          <span
                            dir="ltr"
                            className={`text-sm font-extrabold tabular-nums whitespace-nowrap me-1 ${
                              tx.type === 'income'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : tx.type === 'expense'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {formatMoney(
                              tx.type === 'expense' ? -tx.amount : tx.amount,
                              currency,
                              lang,
                              { signed: tx.type !== 'transfer', showUnit: false },
                            )}
                          </span>

                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={`${t.editTransaction}: ${titleText}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 jib-transition cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(tx)}
                            aria-label={`${t.deleteBtn}: ${titleText}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 jib-transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
