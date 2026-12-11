import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  LayoutGrid,
  Moon,
  Plus,
  ReceiptText,
  Sun,
  SunMedium,
  Wallet,
} from 'lucide-react';
import { AddActionSheet } from './components/AddActionSheet';
import { AuthScreen } from './components/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MoreView } from './components/MoreView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReportsView } from './components/ReportsView';
import { TodayView } from './components/TodayView';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsView } from './components/TransactionsView';
import { getTranslations } from './i18n/translations';
import { auth, googleProvider } from './lib/firebase';
import {
  cloudCreateSharedEntry,
  cloudCreateSharedPocket,
  cloudDeleteAsset,
  cloudDeleteBudget,
  cloudDeleteCheck,
  cloudDeleteCommitment,
  cloudDeleteGoal,
  cloudDeleteSharedEntry,
  cloudDeleteTransaction,
  cloudSavePreferences,
  cloudUpsertAccount,
  cloudUpsertAsset,
  cloudUpsertBudget,
  cloudUpsertCheck,
  cloudUpsertCommitment,
  cloudUpsertGoal,
  cloudUpsertTransaction,
  getSavedLanguage,
  getSavedSessionMode,
  getSavedTheme,
  loadCloudWorkspace,
  loadDemoWorkspace,
  resetDemoWorkspace,
  saveDemoWorkspace,
  saveLanguagePreference,
  saveSessionMode,
} from './services/workspaceStorage';
import {
  Account,
  Asset,
  CheckItem,
  Commitment,
  Language,
  MainTab,
  MoreSubView,
  SavingsGoal,
  SharedEntry,
  SharedPocket,
  Transaction,
  TransactionType,
  UserPreferences,
  WorkspaceData,
} from './types/finance';
import {
  computeMonthlySummary,
  formatMoney,
  shiftIsoDate,
  todayIsoDate,
} from './utils/finance';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function AppShell() {
  const [lang, setLang] = useState<Language>(() => getSavedLanguage());
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionMode, setSessionMode] = useState<'none' | 'demo'>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      saveSessionMode('demo');
      return 'demo';
    }
    return getSavedSessionMode();
  });

  const [guestTheme, setGuestTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(() =>
    sessionMode === 'demo' ? loadDemoWorkspace(getSavedLanguage()) : null,
  );
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<MainTab>('today');
  const [moreSubView, setMoreSubView] = useState<MoreSubView>('hub');
  const [selectedAccountId, setSelectedAccountId] = useState('acc_main');

  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txModalInitialType, setTxModalInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<string>('');

  const t = getTranslations(lang);

  const theme = workspace?.preferences.theme ?? guestTheme;
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    saveLanguagePreference(lang);
  }, [lang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setLoadingCloud(true);
        try {
          const data = await loadCloudWorkspace(
            user.uid,
            user.displayName || 'Milad',
            user.email,
            getSavedLanguage(),
          );
          setWorkspace(data);
          setLang(data.preferences.lang);
          const def = data.accounts.find((a) => a.isDefault) || data.accounts[0];
          if (def) setSelectedAccountId(def.id);
        } catch (err) {
          console.error(err);
          setAuthError(getTranslations(getSavedLanguage()).toastAuthError);
        } finally {
          setLoadingCloud(false);
        }
      }
    });
    return unsub;
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const persistWorkspace = useCallback(
    (updater: (prev: WorkspaceData) => WorkspaceData) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        if (!firebaseUser) {
          saveDemoWorkspace(next);
        }
        return next;
      });
    },
    [firebaseUser],
  );

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    saveLanguagePreference(nextLang);
    if (workspace) {
      const nextPrefs = { ...workspace.preferences, lang: nextLang };
      persistWorkspace((prev) => ({ ...prev, preferences: nextPrefs }));
      if (firebaseUser) {
        void cloudSavePreferences(firebaseUser.uid, nextPrefs);
      }
    }
  };

  const handleUpdatePreferences = (patch: Partial<UserPreferences>) => {
    if (!workspace) return;
    if (patch.lang) setLang(patch.lang);
    const nextPrefs = { ...workspace.preferences, ...patch };
    persistWorkspace((prev) => ({ ...prev, preferences: nextPrefs }));
    if (firebaseUser) {
      void cloudSavePreferences(firebaseUser.uid, nextPrefs);
    }
    showToast(getTranslations(patch.lang || lang).toastSettingsSaved);
  };

  const handleDemoLogin = () => {
    saveSessionMode('demo');
    setSessionMode('demo');
    const demo = loadDemoWorkspace(lang);
    const synced = {
      ...demo,
      preferences: {
        ...demo.preferences,
        lang,
        theme: guestTheme,
      },
    };
    saveDemoWorkspace(synced);
    setWorkspace(synced);
    const def = synced.accounts.find((a) => a.isDefault) || synced.accounts[0];
    if (def) setSelectedAccountId(def.id);
  };

  const handleGoogleLogin = async () => {
    setGoogleBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError(t.toastAuthError);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    saveSessionMode('none');
    setSessionMode('none');
    setWorkspace(null);
    setActiveTab('today');
    setMoreSubView('hub');
  };

  const handleSaveTransaction = (
    draft: Omit<Transaction, 'id' | 'createdAtMs'>,
    existingId?: string,
  ) => {
    if (!workspace) return;

    const updatedAccounts = workspace.accounts.map((a) => ({ ...a }));
    const applyDelta = (
      tx: Pick<Transaction, 'type' | 'amount' | 'accountId' | 'toAccountId'>,
      sign: 1 | -1,
    ) => {
      const src = updatedAccounts.find((a) => a.id === tx.accountId);
      if (src) {
        if (tx.type === 'expense') src.balance -= sign * tx.amount;
        if (tx.type === 'income') src.balance += sign * tx.amount;
        if (tx.type === 'transfer') {
          src.balance -= sign * tx.amount;
          const dst = updatedAccounts.find((a) => a.id === tx.toAccountId);
          if (dst) dst.balance += sign * tx.amount;
        }
      }
    };

    if (existingId) {
      const oldTx = workspace.transactions.find((item) => item.id === existingId);
      if (oldTx) applyDelta(oldTx, -1);
      applyDelta(draft, 1);

      const updatedTx: Transaction = {
        ...draft,
        id: existingId,
        createdAtMs: oldTx?.createdAtMs ?? Date.now(),
      };

      persistWorkspace((prev) => ({
        ...prev,
        accounts: updatedAccounts,
        transactions: prev.transactions.map((item) =>
          item.id === existingId ? updatedTx : item,
        ),
      }));

      if (firebaseUser) {
        void cloudUpsertTransaction(firebaseUser.uid, updatedTx, false);
        for (const acc of updatedAccounts) {
          void cloudUpsertAccount(firebaseUser.uid, acc, false);
        }
      }
      showToast(t.toastTxUpdated);
    } else {
      applyDelta(draft, 1);
      const newTx: Transaction = {
        ...draft,
        id: makeId('tx'),
        createdAtMs: Date.now(),
      };

      persistWorkspace((prev) => ({
        ...prev,
        accounts: updatedAccounts,
        transactions: [newTx, ...prev.transactions],
      }));

      if (firebaseUser) {
        void cloudUpsertTransaction(firebaseUser.uid, newTx, true);
        for (const acc of updatedAccounts) {
          void cloudUpsertAccount(firebaseUser.uid, acc, false);
        }
      }
      showToast(t.toastTxAdded);
    }

    setTxModalOpen(false);
    setEditingTx(null);
  };

  const handleDeleteTransaction = (tx: Transaction) => {
    if (!workspace) return;
    const updatedAccounts = workspace.accounts.map((a) => ({ ...a }));
    const src = updatedAccounts.find((a) => a.id === tx.accountId);
    if (src) {
      if (tx.type === 'expense') src.balance += tx.amount;
      if (tx.type === 'income') src.balance -= tx.amount;
      if (tx.type === 'transfer') {
        src.balance += tx.amount;
        const dst = updatedAccounts.find((a) => a.id === tx.toAccountId);
        if (dst) dst.balance -= tx.amount;
      }
    }

    persistWorkspace((prev) => ({
      ...prev,
      accounts: updatedAccounts,
      transactions: prev.transactions.filter((item) => item.id !== tx.id),
    }));

    if (firebaseUser) {
      void cloudDeleteTransaction(firebaseUser.uid, tx.id);
      for (const acc of updatedAccounts) {
        void cloudUpsertAccount(firebaseUser.uid, acc, false);
      }
    }
    setTxModalOpen(false);
    setEditingTx(null);
    showToast(t.toastTxDeleted);
  };

  const handleSaveBudget = (categoryId: string, limitAmount: number, periodYm?: string) => {
    if (!workspace) return;
    const ym = periodYm || todayIsoDate().slice(0, 7);
    const existing = workspace.budgets.find(
      (b) => b.categoryId === categoryId && b.period === ym,
    );
    const targetBudget = existing
      ? { ...existing, limit: limitAmount }
      : { id: makeId('bud'), categoryId, limit: limitAmount, period: ym };

    persistWorkspace((prev) => ({
      ...prev,
      budgets: existing
        ? prev.budgets.map((b) => (b.id === existing.id ? targetBudget : b))
        : [...prev.budgets, targetBudget],
    }));

    if (firebaseUser) {
      void cloudUpsertBudget(firebaseUser.uid, targetBudget, !existing);
    }
    showToast(t.toastBudgetSaved);
  };

  const handleDeleteBudget = (budgetId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.id !== budgetId),
    }));
    if (firebaseUser) {
      void cloudDeleteBudget(firebaseUser.uid, budgetId);
    }
  };

  const handleApplySmartBudgets = (monthlyIncome: number, periodYm?: string) => {
    const splits: Array<[string, number]> = [
      ['housing', Math.round(monthlyIncome * 0.25)],
      ['groceries', Math.round(monthlyIncome * 0.15)],
      ['bills', Math.round(monthlyIncome * 0.06)],
      ['transport', Math.round(monthlyIncome * 0.06)],
      ['food', Math.round(monthlyIncome * 0.12)],
      ['shopping', Math.round(monthlyIncome * 0.1)],
    ];
    const ym = periodYm || todayIsoDate().slice(0, 7);
    const nextBudgets = [...(workspace?.budgets || [])];

    for (const [catId, lim] of splits) {
      const idx = nextBudgets.findIndex((b) => b.categoryId === catId && b.period === ym);
      const item =
        idx >= 0
          ? { ...nextBudgets[idx], limit: lim }
          : { id: makeId('bud'), categoryId: catId, limit: lim, period: ym };
      if (idx >= 0) nextBudgets[idx] = item;
      else nextBudgets.push(item);
      if (firebaseUser) {
        void cloudUpsertBudget(firebaseUser.uid, item, idx < 0);
      }
    }

    persistWorkspace((prev) => ({ ...prev, budgets: nextBudgets }));
    showToast(t.toastBudgetSaved);
  };

  const handleCreateGoal = (goalDraft: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = { ...goalDraft, id: makeId('goal') };
    persistWorkspace((prev) => ({ ...prev, goals: [...prev.goals, newGoal] }));
    if (firebaseUser) {
      void cloudUpsertGoal(firebaseUser.uid, newGoal, true);
    }
    showToast(t.toastGoalCreated);
  };

  const handleDepositGoal = (goalId: string, amount: number) => {
    if (!workspace) return;
    const goal = workspace.goals.find((g) => g.id === goalId);
    if (!goal) return;
    const updatedGoal: SavingsGoal = {
      ...goal,
      savedAmount: goal.savedAmount + amount,
    };
    persistWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? updatedGoal : g)),
    }));
    if (firebaseUser) {
      void cloudUpsertGoal(firebaseUser.uid, updatedGoal, false);
    }
    showToast(t.toastGoalDeposited);
  };

  const handleDeleteGoal = (goalId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
    if (firebaseUser) {
      void cloudDeleteGoal(firebaseUser.uid, goalId);
    }
  };

  const handleCreateCommitment = (draft: Omit<Commitment, 'id'>) => {
    const newCom: Commitment = { ...draft, id: makeId('com') };
    persistWorkspace((prev) => ({ ...prev, commitments: [...prev.commitments, newCom] }));
    if (firebaseUser) {
      void cloudUpsertCommitment(firebaseUser.uid, newCom, true);
    }
    showToast(t.toastCommitmentAdded);
  };

  const handlePayCommitment = (com: Commitment) => {
    if (!workspace || com.status === 'completed') return;
    const nextPaidCount = com.paidCount + 1;
    const isCompleted = nextPaidCount >= com.totalCount;
    const updatedCom: Commitment = {
      ...com,
      paidCount: nextPaidCount,
      paidAmount: Math.min(com.totalAmount, com.paidAmount + com.installmentAmount),
      nextDueDate: shiftIsoDate(com.nextDueDate, 30),
      status: isCompleted ? 'completed' : 'active',
    };

    const isReceivable = com.kind === 'receivable';
    const newTx: Transaction = {
      id: makeId('tx'),
      type: isReceivable ? 'income' : 'expense',
      amount: com.installmentAmount,
      categoryId: isReceivable ? 'other_inc' : 'installment',
      accountId: com.accountId,
      date: todayIsoDate(),
      note: com.title,
      createdAtMs: Date.now(),
    };

    const updatedAccounts = workspace.accounts.map((a) =>
      a.id === com.accountId
        ? {
            ...a,
            balance: isReceivable
              ? a.balance + com.installmentAmount
              : a.balance - com.installmentAmount,
          }
        : a,
    );

    persistWorkspace((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => (c.id === com.id ? updatedCom : c)),
      accounts: updatedAccounts,
      transactions: [newTx, ...prev.transactions],
    }));

    if (firebaseUser) {
      void cloudUpsertCommitment(firebaseUser.uid, updatedCom, false);
      void cloudUpsertTransaction(firebaseUser.uid, newTx, true);
      const changedAcc = updatedAccounts.find((a) => a.id === com.accountId);
      if (changedAcc) void cloudUpsertAccount(firebaseUser.uid, changedAcc, false);
    }
    showToast(t.toastCommitmentPaid);
  };

  const handleDeleteCommitment = (comId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      commitments: prev.commitments.filter((c) => c.id !== comId),
    }));
    if (firebaseUser) {
      void cloudDeleteCommitment(firebaseUser.uid, comId);
    }
  };

  const handleCreateCheck = (draft: Omit<CheckItem, 'id'>) => {
    const item: CheckItem = { ...draft, id: makeId('chk') };
    persistWorkspace((prev) => ({ ...prev, checks: [...prev.checks, item] }));
    if (firebaseUser) {
      void cloudUpsertCheck(firebaseUser.uid, item, true);
    }
    showToast(t.toastCheckSaved);
  };

  const handleClearCheck = (chk: CheckItem) => {
    if (!workspace || chk.status === 'cleared') return;
    const updatedChk: CheckItem = { ...chk, status: 'cleared' };
    const isReceived = chk.direction === 'received';
    const newTx: Transaction = {
      id: makeId('tx'),
      type: isReceived ? 'income' : 'expense',
      amount: chk.amount,
      categoryId: isReceived ? 'other_inc' : 'bills',
      accountId: chk.accountId,
      date: todayIsoDate(),
      note: chk.title,
      createdAtMs: Date.now(),
    };
    const updatedAccounts = workspace.accounts.map((a) =>
      a.id === chk.accountId
        ? {
            ...a,
            balance: isReceived ? a.balance + chk.amount : a.balance - chk.amount,
          }
        : a,
    );
    persistWorkspace((prev) => ({
      ...prev,
      checks: prev.checks.map((c) => (c.id === chk.id ? updatedChk : c)),
      accounts: updatedAccounts,
      transactions: [newTx, ...prev.transactions],
    }));
    if (firebaseUser) {
      void cloudUpsertCheck(firebaseUser.uid, updatedChk, false);
      void cloudUpsertTransaction(firebaseUser.uid, newTx, true);
      const changedAcc = updatedAccounts.find((a) => a.id === chk.accountId);
      if (changedAcc) void cloudUpsertAccount(firebaseUser.uid, changedAcc, false);
    }
    showToast(t.toastCheckSaved);
  };

  const handleDeleteCheck = (chkId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      checks: prev.checks.filter((c) => c.id !== chkId),
    }));
    if (firebaseUser) {
      void cloudDeleteCheck(firebaseUser.uid, chkId);
    }
  };

  const handleCreatePocket = (draft: Omit<SharedPocket, 'id'>) => {
    const poc: SharedPocket = { ...draft, id: makeId('poc') };
    persistWorkspace((prev) => ({ ...prev, sharedPockets: [...prev.sharedPockets, poc] }));
    if (firebaseUser) {
      void cloudCreateSharedPocket(firebaseUser.uid, poc);
    }
    showToast(t.toastPocketSaved);
  };

  const handleCreateSharedEntry = (draft: Omit<SharedEntry, 'id' | 'createdAtMs'>) => {
    const entry: SharedEntry = { ...draft, id: makeId('she'), createdAtMs: Date.now() };
    persistWorkspace((prev) => ({ ...prev, sharedEntries: [entry, ...prev.sharedEntries] }));
    if (firebaseUser) {
      void cloudCreateSharedEntry(firebaseUser.uid, entry);
    }
    showToast(t.toastPocketSaved);
  };

  const handleDeleteSharedEntry = (entryId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      sharedEntries: prev.sharedEntries.filter((e) => e.id !== entryId),
    }));
    if (firebaseUser) {
      void cloudDeleteSharedEntry(firebaseUser.uid, entryId);
    }
  };

  const handleSaveAccount = (draft: Omit<Account, 'id'>, existingId?: string) => {
    if (!workspace) return;
    if (existingId) {
      const updated: Account = { ...draft, id: existingId };
      persistWorkspace((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) => (a.id === existingId ? updated : a)),
      }));
      if (firebaseUser) {
        void cloudUpsertAccount(firebaseUser.uid, updated, false);
      }
    } else {
      const created: Account = { ...draft, id: makeId('acc') };
      persistWorkspace((prev) => ({
        ...prev,
        accounts: [...prev.accounts, created],
      }));
      if (firebaseUser) {
        void cloudUpsertAccount(firebaseUser.uid, created, true);
      }
    }
    showToast(t.toastAccountSaved);
  };

  const handleSetDefaultAccount = (accountId: string) => {
    if (!workspace) return;
    const nextAccounts = workspace.accounts.map((a) => ({
      ...a,
      isDefault: a.id === accountId,
    }));
    persistWorkspace((prev) => ({ ...prev, accounts: nextAccounts }));
    setSelectedAccountId(accountId);
    if (firebaseUser) {
      for (const acc of nextAccounts) {
        void cloudUpsertAccount(firebaseUser.uid, acc, false);
      }
    }
    showToast(t.toastAccountSaved);
  };

  const handleSaveAsset = (draft: Omit<Asset, 'id'>, existingId?: string) => {
    if (!workspace) return;
    if (existingId) {
      const updated: Asset = { ...draft, id: existingId };
      persistWorkspace((prev) => ({
        ...prev,
        assets: prev.assets.map((a) => (a.id === existingId ? updated : a)),
      }));
      if (firebaseUser) {
        void cloudUpsertAsset(firebaseUser.uid, updated, false);
      }
    } else {
      const created: Asset = { ...draft, id: makeId('ast') };
      persistWorkspace((prev) => ({
        ...prev,
        assets: [...prev.assets, created],
      }));
      if (firebaseUser) {
        void cloudUpsertAsset(firebaseUser.uid, created, true);
      }
    }
    showToast(t.toastAssetSaved);
  };

  const handleDeleteAsset = (assetId: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      assets: prev.assets.filter((a) => a.id !== assetId),
    }));
    if (firebaseUser) {
      void cloudDeleteAsset(firebaseUser.uid, assetId);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetDemoWorkspace(lang);
    setWorkspace(fresh);
    setSelectedAccountId(fresh.accounts[0]?.id || 'acc_main');
    showToast(t.toastDemoReset);
  };

  if (!authReady || loadingCloud) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#090d16] flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <div className="h-28 rounded-3xl jib-surface animate-pulse" />
          <div className="h-44 rounded-3xl jib-surface animate-pulse" />
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <>
        <AuthScreen
          t={t}
          lang={lang}
          theme={theme}
          onChangeLang={handleLanguageChange}
          onToggleTheme={() => {
            const next = guestTheme === 'dark' ? 'light' : 'dark';
            setGuestTheme(next);
            try {
              localStorage.setItem('jibeman_theme_v1', next);
            } catch {
              // Ignore
            }
          }}
          onDemoLogin={handleDemoLogin}
          onGoogleLogin={handleGoogleLogin}
          googleBusy={googleBusy}
          authError={authError}
        />
        <OfflineIndicator t={t} />
      </>
    );
  }

  const navItems: Array<{ key: MainTab; label: string; icon: React.ReactNode }> = [
    { key: 'today', label: t.navToday, icon: <SunMedium className="w-5 h-5" /> },
    { key: 'tx', label: t.navTransactions, icon: <ReceiptText className="w-5 h-5" /> },
    { key: 'report', label: t.navReports, icon: <BarChart3 className="w-5 h-5" /> },
    { key: 'more', label: t.navMore, icon: <LayoutGrid className="w-5 h-5" /> },
  ];

  const openMoreModule = (sub: MoreSubView) => {
    setActiveTab('more');
    setMoreSubView(sub);
  };

  const totalLiquidSidebar = workspace.accounts.reduce((s, a) => s + a.balance, 0);
  const currentMonthSummary = computeMonthlySummary(
    workspace.transactions,
    todayIsoDate().slice(0, 7),
  );

  return (
    <div className="min-h-screen relative text-slate-900 dark:text-slate-100 flex overflow-x-hidden">
      {/* Fixed iOS 27.2 Atmospheric Refractive Backdrop */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 jib-liquid-backdrop" />

      {/* Desktop Floating Liquid Glass Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[268px] shrink-0 jib-surface rounded-[30px] m-3 me-0 p-5 sticky top-3 h-[calc(100vh-24px)]">
        <div className="flex items-center gap-3 pb-5 border-b jib-divider">
          <div className="w-10 h-10 rounded-[14px] jib-liquid-cta text-white flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-black tracking-tight truncate text-slate-900 dark:text-white">
              {t.appName}
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {firebaseUser ? t.cloudSynced : t.demoModeBadge}
            </div>
          </div>
        </div>

        <nav aria-label={t.appName} className="mt-5 flex-1 space-y-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  if (item.key === 'more') setMoreSubView('hub');
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-extrabold jib-transition cursor-pointer ${
                  active
                    ? 'bg-white/85 dark:bg-white/[0.14] text-[#007AFF] dark:text-[#409CFF] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/45 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t jib-divider space-y-4">
          <div className="px-1 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {t.totalAccountsHeading}
              </span>
              <span className="font-black tabular-nums text-slate-900 dark:text-white">
                {formatMoney(totalLiquidSidebar, workspace.preferences.currency, lang, {
                  compact: true,
                })}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {t.netBalanceLabel}
              </span>
              <span
                dir={lang === 'en' ? 'ltr' : undefined}
                className={`font-extrabold tabular-nums ${
                  currentMonthSummary.net >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatMoney(currentMonthSummary.net, workspace.preferences.currency, lang, {
                  compact: true,
                  signed: true,
                })}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddSheetOpen(true)}
            className="w-full h-11 rounded-2xl jib-liquid-cta active:scale-[0.98] text-white font-extrabold text-sm flex items-center justify-center gap-2 jib-transition cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.navAdd}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-10">
        {/* Compact Floating Liquid Glass Top Bar */}
        <header className="sticky top-2.5 z-30 h-12 mt-2.5 mx-3 sm:mx-6 lg:mx-8 rounded-2xl jib-glass-dock px-3.5 sm:px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-[10px] jib-liquid-cta text-white flex items-center justify-center shrink-0">
                <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span className="text-sm font-black text-slate-900 dark:text-white truncate">
                {t.appName}
              </span>
            </div>
            <LanguageSwitcher
              lang={lang}
              onChange={handleLanguageChange}
              ariaLabel={t.langSwitchLabel}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton t={t} />
            <button
              type="button"
              onClick={() =>
                handleUpdatePreferences({
                  theme: theme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              className="w-8 h-8 rounded-full flex items-center justify-center jib-subtile text-slate-700 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Active Page Content */}
        <main className="w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7">
          {activeTab === 'today' && (
            <TodayView
              t={t}
              lang={lang}
              currency={workspace.preferences.currency}
              finStartDay={workspace.preferences.finStartDay}
              displayName={workspace.preferences.displayName}
              coachPersona={workspace.preferences.coachPersona}
              accounts={workspace.accounts}
              assets={workspace.assets}
              selectedAccountId={selectedAccountId}
              onSelectAccount={setSelectedAccountId}
              transactions={workspace.transactions}
              commitments={workspace.commitments}
              onQuickAdd={(type) => {
                setEditingTx(null);
                setTxModalInitialType(type);
                setTxModalOpen(true);
              }}
              onEditTx={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onNavigateTab={setActiveTab}
              onOpenMoreModule={openMoreModule}
              onPayCommitment={handlePayCommitment}
            />
          )}

          {activeTab === 'tx' && (
            <TransactionsView
              t={t}
              lang={lang}
              currency={workspace.preferences.currency}
              accounts={workspace.accounts}
              transactions={workspace.transactions}
              onAddNew={() => {
                setEditingTx(null);
                setTxModalInitialType('expense');
                setTxModalOpen(true);
              }}
              onEdit={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDelete={handleDeleteTransaction}
              onToast={showToast}
            />
          )}

          {activeTab === 'report' && (
            <ReportsView
              t={t}
              lang={lang}
              currency={workspace.preferences.currency}
              transactions={workspace.transactions}
              budgets={workspace.budgets}
            />
          )}

          {activeTab === 'more' && (
            <MoreView
              t={t}
              subView={moreSubView}
              onChangeSubView={setMoreSubView}
              preferences={workspace.preferences}
              onUpdatePreferences={handleUpdatePreferences}
              accounts={workspace.accounts}
              assets={workspace.assets}
              transactions={workspace.transactions}
              budgets={workspace.budgets}
              goals={workspace.goals}
              commitments={workspace.commitments}
              checks={workspace.checks}
              sharedPockets={workspace.sharedPockets}
              sharedEntries={workspace.sharedEntries}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
              onApplySmartBudgets={handleApplySmartBudgets}
              onCreateGoal={handleCreateGoal}
              onDepositGoal={handleDepositGoal}
              onDeleteGoal={handleDeleteGoal}
              onCreateCommitment={handleCreateCommitment}
              onPayCommitment={handlePayCommitment}
              onDeleteCommitment={handleDeleteCommitment}
              onCreateCheck={handleCreateCheck}
              onClearCheck={handleClearCheck}
              onDeleteCheck={handleDeleteCheck}
              onCreatePocket={handleCreatePocket}
              onCreateSharedEntry={handleCreateSharedEntry}
              onDeleteSharedEntry={handleDeleteSharedEntry}
              onSaveAccount={handleSaveAccount}
              onSetDefaultAccount={handleSetDefaultAccount}
              onSaveAsset={handleSaveAsset}
              onDeleteAsset={handleDeleteAsset}
              onResetDemo={handleResetDemo}
              onSignOut={() => void handleSignOut()}
              isCloudUser={!!firebaseUser}
            />
          )}
        </main>
      </div>

      {/* iOS 27.2 Floating Liquid Glass Capsule Bottom Navigation Dock */}
      <nav
        aria-label={t.appName}
        className="lg:hidden fixed bottom-2.5 inset-x-3 z-40 h-14 rounded-[28px] jib-glass-dock px-1.5 grid grid-cols-5 items-center"
      >
        {navItems.slice(0, 2).map((item) => {
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              aria-current={active ? 'page' : undefined}
              className={`h-11 mx-0.5 rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold jib-transition cursor-pointer ${
                active
                  ? 'bg-slate-900/[0.07] dark:bg-white/[0.15] text-[#007AFF] dark:text-[#409CFF] shadow-xs ring-1 ring-black/[0.04] dark:ring-white/15'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => setAddSheetOpen(true)}
            aria-label={t.navAdd}
            className="w-11 h-11 rounded-[20px] jib-liquid-cta text-white flex items-center justify-center active:scale-95 jib-transition cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {navItems.slice(2).map((item) => {
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveTab(item.key);
                if (item.key === 'more') setMoreSubView('hub');
              }}
              aria-current={active ? 'page' : undefined}
              className={`h-11 mx-0.5 rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold jib-transition cursor-pointer ${
                active
                  ? 'bg-slate-900/[0.07] dark:bg-white/[0.15] text-[#007AFF] dark:text-[#409CFF] shadow-xs ring-1 ring-black/[0.04] dark:ring-white/15'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Center + Quick Action Sheet ("چی اضافه کنیم؟") */}
      <AddActionSheet
        open={addSheetOpen}
        t={t}
        onClose={() => setAddSheetOpen(false)}
        onSelectTransaction={(type) => {
          setEditingTx(null);
          setTxModalInitialType(type);
          setTxModalOpen(true);
        }}
        onSelectModule={openMoreModule}
      />

      {/* Transaction Create / Edit Modal */}
      <TransactionModal
        open={txModalOpen}
        t={t}
        lang={lang}
        currency={workspace.preferences.currency}
        accounts={workspace.accounts}
        initialType={txModalInitialType}
        editingTx={editingTx}
        defaultAccountId={selectedAccountId}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
      />

      {/* Liquid Glass Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[68px] lg:top-auto lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full jib-glass-dock text-slate-900 dark:text-white text-xs font-extrabold whitespace-nowrap pointer-events-none"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator t={t} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
