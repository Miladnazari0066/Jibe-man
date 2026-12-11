import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionType,
} from '../types/finance';
import {
  amountInWords,
  formatMoney,
  parseAmountInput,
  todayIsoDate,
  validateTransactionInput,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  open: boolean;
  t: Translations;
  lang: Language;
  currency: CurrencyCode;
  accounts: Account[];
  initialType: TransactionType;
  editingTx: Transaction | null;
  defaultAccountId: string;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAtMs'>, existingId?: string) => void;
  onDelete?: (tx: Transaction) => void;
}

export const TransactionModal: React.FC<Props> = ({
  open,
  t,
  lang,
  currency,
  accounts,
  initialType,
  editingTx,
  defaultAccountId,
  onClose,
  onSave,
  onDelete,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amountRaw, setAmountRaw] = useState('');
  const [categoryId, setCategoryId] = useState('food');
  const [accountId, setAccountId] = useState(defaultAccountId);
  const [toAccountId, setToAccountId] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setType(editingTx.type);
      setAmountRaw(String(editingTx.amount));
      setCategoryId(editingTx.categoryId);
      setAccountId(editingTx.accountId);
      setToAccountId(editingTx.toAccountId || '');
      setDate(editingTx.date);
      setNote(editingTx.note);
    } else {
      const nextType = initialType;
      setType(nextType);
      setAmountRaw('');
      setCategoryId(
        nextType === 'income' ? 'salary' : nextType === 'transfer' ? 'transfer' : 'food',
      );
      const firstAcc = defaultAccountId || accounts[0]?.id || '';
      const secondAcc = accounts.find((a) => a.id !== firstAcc)?.id || '';
      setAccountId(firstAcc);
      setToAccountId(secondAcc);
      setDate(todayIsoDate());
      setNote('');
    }
    setError('');
  }, [open, editingTx, initialType, defaultAccountId, accounts]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const parsedAmount = parseAmountInput(amountRaw);
  const wordsHint = amountInWords(parsedAmount, currency, lang);
  const availableCategories = CATEGORIES.filter((c) => c.type === type);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const matching = CATEGORIES.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId) && matching[0]) {
      setCategoryId(matching[0].id);
    }
    if (nextType === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      const alt = accounts.find((a) => a.id !== accountId);
      if (alt) setToAccountId(alt.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateTransactionInput({
      amount: parsedAmount,
      categoryId,
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      type,
      date,
      note: note.trim(),
    });

    if (!check.ok) {
      const map = {
        invalid_amount: t.errInvalidAmount,
        missing_account: t.errMissingAccount,
        same_account: t.errSameAccount,
        invalid_date: t.errInvalidDate,
        note_too_long: t.errNoteTooLong,
      };
      setError(check.errorKey ? map[check.errorKey] : t.errRequiredField);
      return;
    }

    onSave(
      {
        type,
        amount: parsedAmount,
        categoryId,
        accountId,
        ...(type === 'transfer' ? { toAccountId } : {}),
        date,
        note: note.trim(),
      },
      editingTx?.id,
    );
  };

  const presets =
    currency === 'USD' || currency === 'EUR'
      ? [10, 25, 50, 100]
      : [100_000, 250_000, 500_000, 1_000_000];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/35 dark:bg-black/60 backdrop-blur-md p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[32px] sm:rounded-[30px] jib-glass-sheet p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 rounded-full bg-slate-900/20 dark:bg-white/25 mx-auto mb-4"
        />
        <div className="flex items-center justify-between mb-4">
          <h2
            id="tx-modal-title"
            className="text-lg font-black text-slate-900 dark:text-white tracking-tight"
          >
            {editingTx ? t.editTransaction : t.newTransaction}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center jib-subtile text-slate-600 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full jib-subtile">
            {(
              [
                ['expense', t.filterExpense, 'text-rose-600 dark:text-rose-400'],
                ['income', t.filterIncome, 'text-emerald-600 dark:text-emerald-400'],
                ['transfer', t.filterTransfer, 'text-sky-600 dark:text-sky-400'],
              ] as const
            ).map(([val, label, activeText]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleTypeSwitch(val)}
                aria-pressed={type === val}
                className={`py-2 rounded-full text-xs font-extrabold jib-transition cursor-pointer ${
                  type === val
                    ? `bg-white/95 dark:bg-white/[0.18] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/20 ${activeText}`
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="tx-amount-input"
              className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.amountLabel}
            </label>
            <input
              id="tx-amount-input"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(e.target.value);
                if (error) setError('');
              }}
              placeholder="0"
              className="w-full h-14 rounded-2xl jib-subtile px-4 text-center font-mono-num text-2xl font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
            />
            <div className="mt-1.5 min-h-[20px] text-center text-xs font-bold text-[#007AFF] dark:text-[#409CFF]">
              {wordsHint}
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountRaw(String(val))}
                  className="px-3 py-1 rounded-full jib-subtile text-[#007AFF] dark:text-[#409CFF] text-xs font-extrabold tabular-nums hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
                >
                  {formatMoney(val, currency, lang, { showUnit: false })}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              {t.categoryLabel}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-0.5">
              {availableCategories.map((cat) => {
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl border text-center jib-transition cursor-pointer ${
                      selected
                        ? 'border-[#0A84FF]/60 bg-[#0A84FF]/14 text-[#007AFF] dark:text-[#409CFF] shadow-xs'
                        : 'jib-subtile text-slate-600 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-white/[0.10]'
                    }`}
                  >
                    <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                    <span className="text-[11px] font-bold leading-tight line-clamp-1">
                      {lang === 'fa' ? cat.labelFa : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-account-select"
                className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.accountLabel}
              </label>
              <select
                id="tx-account-select"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full h-11 rounded-2xl jib-subtile px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="text-slate-900 bg-white">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' ? (
              <div>
                <label
                  htmlFor="tx-to-account-select"
                  className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.toAccountLabel}
                </label>
                <select
                  id="tx-to-account-select"
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full h-11 rounded-2xl jib-subtile px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id} className="text-slate-900 bg-white">
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="tx-date-input"
                  className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.dateLabel}
                </label>
                <input
                  id="tx-date-input"
                  type="date"
                  dir="ltr"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 rounded-2xl jib-subtile px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
                />
              </div>
            )}
          </div>

          {type === 'transfer' && (
            <div>
              <label
                htmlFor="tx-transfer-date"
                className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.dateLabel}
              </label>
              <input
                id="tx-transfer-date"
                type="date"
                dir="ltr"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 rounded-2xl jib-subtile px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="tx-note-input"
              className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.noteLabel}
            </label>
            <input
              id="tx-note-input"
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full h-11 rounded-2xl jib-subtile px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            {editingTx && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(editingTx)}
                aria-label={t.deleteBtn}
                className="h-12 px-4 rounded-2xl bg-rose-500/14 text-rose-600 dark:text-rose-300 font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-rose-500/22 jib-transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.deleteBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-12 px-5 rounded-2xl jib-subtile text-slate-800 dark:text-slate-100 font-bold text-sm hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="flex-1 h-12 rounded-2xl jib-liquid-cta text-white font-extrabold text-sm jib-transition cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
