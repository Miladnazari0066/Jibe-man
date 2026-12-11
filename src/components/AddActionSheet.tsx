import React, { useEffect } from 'react';
import {
  CalendarClock,
  CreditCard,
  Gem,
  Minus,
  PieChart,
  PiggyBank,
  Plus,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MoreSubView, TransactionType } from '../types/finance';

interface Props {
  open: boolean;
  t: Translations;
  onClose: () => void;
  onSelectTransaction: (type: TransactionType) => void;
  onSelectModule: (subView: MoreSubView) => void;
}

export const AddActionSheet: React.FC<Props> = ({
  open,
  t,
  onClose,
  onSelectTransaction,
  onSelectModule,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const actions: Array<{
    key: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    iconBg: string;
    onClick: () => void;
  }> = [
    {
      key: 'expense',
      title: t.addActionExpense,
      desc: t.addActionExpenseDesc,
      icon: <Minus className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
      onClick: () => {
        onClose();
        onSelectTransaction('expense');
      },
    },
    {
      key: 'income',
      title: t.addActionIncome,
      desc: t.addActionIncomeDesc,
      icon: <Plus className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
      onClick: () => {
        onClose();
        onSelectTransaction('income');
      },
    },
    {
      key: 'budget',
      title: t.addActionBudget,
      desc: t.addActionBudgetDesc,
      icon: <PieChart className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
      onClick: () => {
        onClose();
        onSelectModule('budgets');
      },
    },
    {
      key: 'savings',
      title: t.addActionSavings,
      desc: t.addActionSavingsDesc,
      icon: <PiggyBank className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
      onClick: () => {
        onClose();
        onSelectModule('savings');
      },
    },
    {
      key: 'debt',
      title: t.addActionDebt,
      desc: t.addActionDebtDesc,
      icon: <CalendarClock className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
      onClick: () => {
        onClose();
        onSelectModule('commitments');
      },
    },
    {
      key: 'account',
      title: t.addActionAccount,
      desc: t.addActionAccountDesc,
      icon: <CreditCard className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
      onClick: () => {
        onClose();
        onSelectModule('accounts');
      },
    },
    {
      key: 'asset',
      title: t.addActionAsset,
      desc: t.addActionAssetDesc,
      icon: <Gem className="w-4 h-4" aria-hidden="true" />,
      iconBg: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
      onClick: () => {
        onClose();
        onSelectModule('assets');
      },
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/35 dark:bg-black/60 backdrop-blur-md p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[32px] sm:rounded-[30px] jib-glass-sheet p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 rounded-full bg-slate-900/20 dark:bg-white/25 mx-auto mb-4"
        />

        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-full flex items-center justify-center jib-subtile text-slate-600 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <h2
            id="add-sheet-title"
            className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight"
          >
            {t.addSheetTitle}
          </h2>
          <div className="w-9" aria-hidden="true" />
        </div>

        <div className="rounded-[22px] jib-subtile divide-y jib-divider overflow-hidden">
          {actions.map((act) => (
            <button
              key={act.key}
              type="button"
              onClick={act.onClick}
              className="w-full px-4 py-3.5 flex items-center gap-3.5 text-start hover:bg-white/65 dark:hover:bg-white/[0.06] jib-transition cursor-pointer"
            >
              <div
                className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${act.iconBg}`}
              >
                {act.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {act.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {act.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
