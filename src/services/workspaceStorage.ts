import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createSeedWorkspace } from '../data/seed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Account,
  Asset,
  Budget,
  CheckItem,
  CoachPersonaId,
  Commitment,
  Language,
  SavingsGoal,
  SharedEntry,
  SharedPocket,
  Transaction,
  UserPreferences,
  WorkspaceData,
} from '../types/finance';

const LS_DATA_KEY = 'jibeman_workspace_v2';
const LS_LANG_KEY = 'jibeman_lang_v1';
const LS_THEME_KEY = 'jibeman_theme_v1';
const LS_SESSION_KEY = 'jibeman_session_v1';

export function getSavedLanguage(): Language {
  try {
    const raw = localStorage.getItem(LS_LANG_KEY);
    return raw === 'en' ? 'en' : 'fa';
  } catch {
    return 'fa';
  }
}

export function saveLanguagePreference(lang: Language) {
  try {
    localStorage.setItem(LS_LANG_KEY, lang);
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedTheme(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(LS_THEME_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function getSavedSessionMode(): 'none' | 'demo' {
  try {
    const raw = localStorage.getItem(LS_SESSION_KEY);
    return raw === 'demo' ? 'demo' : 'none';
  } catch {
    return 'none';
  }
}

export function saveSessionMode(mode: 'none' | 'demo') {
  try {
    if (mode === 'none') {
      localStorage.removeItem(LS_SESSION_KEY);
    } else {
      localStorage.setItem(LS_SESSION_KEY, mode);
    }
  } catch {
    // Ignore
  }
}

function normalizeCoachPersona(val: unknown): CoachPersonaId {
  if (val === 'dara' || val === 'sara' || val === 'strict') return val;
  return 'parsa';
}

export function loadDemoWorkspace(lang: Language): WorkspaceData {
  const seed = createSeedWorkspace(lang);
  try {
    const raw = localStorage.getItem(LS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceData>;
      if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.transactions)) {
        return {
          preferences: {
            displayName: parsed.preferences?.displayName || seed.preferences.displayName,
            lang: getSavedLanguage(),
            theme: parsed.preferences?.theme === 'light' ? 'light' : 'dark',
            currency: parsed.preferences?.currency || 'TOMAN',
            finStartDay: parsed.preferences?.finStartDay || 17,
            coachPersona: normalizeCoachPersona(parsed.preferences?.coachPersona),
          },
          accounts: parsed.accounts,
          transactions: parsed.transactions,
          budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
          goals: Array.isArray(parsed.goals) ? parsed.goals : [],
          commitments: Array.isArray(parsed.commitments) ? parsed.commitments : [],
          assets: Array.isArray(parsed.assets) ? parsed.assets : [],
          checks: Array.isArray(parsed.checks) ? parsed.checks : [],
          sharedPockets: Array.isArray(parsed.sharedPockets) ? parsed.sharedPockets : seed.sharedPockets,
          sharedEntries: Array.isArray(parsed.sharedEntries) ? parsed.sharedEntries : [],
        };
      }
    }
  } catch {
    // Fallback to seed
  }
  saveDemoWorkspace(seed);
  return seed;
}

export function saveDemoWorkspace(data: WorkspaceData) {
  try {
    localStorage.setItem(LS_DATA_KEY, JSON.stringify(data));
    localStorage.setItem(LS_LANG_KEY, data.preferences.lang);
    localStorage.setItem(LS_THEME_KEY, data.preferences.theme);
  } catch {
    // Ignore
  }
}

export function resetDemoWorkspace(lang: Language): WorkspaceData {
  const seed = createSeedWorkspace(lang);
  saveDemoWorkspace(seed);
  return seed;
}

function clampString(val: string, maxLen: number): string {
  return String(val || '').trim().slice(0, maxLen);
}

export async function loadCloudWorkspace(
  uid: string,
  displayName: string,
  email: string | null,
  fallbackLang: Language,
): Promise<WorkspaceData> {
  const userPath = `users/${uid}`;
  let preferences: UserPreferences;

  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      const d = userSnap.data();
      preferences = {
        displayName: String(d.displayName || displayName).slice(0, 80),
        lang: d.lang === 'en' ? 'en' : 'fa',
        theme: d.theme === 'light' ? 'light' : 'dark',
        currency:
          d.currency === 'IRR' || d.currency === 'USD' || d.currency === 'EUR'
            ? d.currency
            : 'TOMAN',
        finStartDay: Number(d.finStartDay) || 17,
        coachPersona: normalizeCoachPersona(d.coachPersona),
      };
    } else {
      const seed = createSeedWorkspace(fallbackLang);
      preferences = {
        ...seed.preferences,
        displayName: clampString(displayName || 'Milad', 80) || 'User',
      };
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', uid), {
        uid,
        displayName: preferences.displayName,
        ...(email ? { email: clampString(email, 160) } : {}),
        lang: preferences.lang,
        theme: preferences.theme,
        currency: preferences.currency,
        finStartDay: preferences.finStartDay,
        coachPersona: preferences.coachPersona,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      for (const acc of seed.accounts) {
        batch.set(doc(db, 'users', uid, 'accounts', acc.id), {
          ...acc,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ast of seed.assets) {
        batch.set(doc(db, 'users', uid, 'assets', ast.id), {
          ...ast,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const poc of seed.sharedPockets) {
        batch.set(doc(db, 'users', uid, 'sharedPockets', poc.id), {
          ...poc,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      const txBatch = writeBatch(db);
      for (const tx of seed.transactions) {
        txBatch.set(doc(db, 'users', uid, 'transactions', tx.id), {
          id: tx.id,
          ownerId: uid,
          type: tx.type,
          amount: tx.amount,
          categoryId: tx.categoryId,
          accountId: tx.accountId,
          date: tx.date,
          note: clampString(tx.note, 200),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const com of seed.commitments) {
        txBatch.set(doc(db, 'users', uid, 'commitments', com.id), {
          ...com,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const chk of seed.checks) {
        txBatch.set(doc(db, 'users', uid, 'checks', chk.id), {
          ...chk,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const sh of seed.sharedEntries) {
        txBatch.set(doc(db, 'users', uid, 'sharedEntries', sh.id), {
          id: sh.id,
          ownerId: uid,
          pocketId: sh.pocketId,
          title: clampString(sh.title, 80),
          amount: sh.amount,
          paidBy: sh.paidBy,
          date: sh.date,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await txBatch.commit();

      return {
        ...seed,
        preferences,
      };
    }
  } catch (err) {
    return handleFirestoreError(err, OperationType.GET, userPath);
  }

  try {
    const [accSnap, txSnap, budSnap, goalSnap, comSnap, astSnap, chkSnap, pocSnap, shSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'accounts'), where('ownerId', '==', uid), limit(30))),
        getDocs(query(collection(db, 'users', uid, 'transactions'), where('ownerId', '==', uid), limit(250))),
        getDocs(query(collection(db, 'users', uid, 'budgets'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'goals'), where('ownerId', '==', uid), limit(30))),
        getDocs(query(collection(db, 'users', uid, 'commitments'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'assets'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'checks'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'sharedPockets'), where('ownerId', '==', uid), limit(20))),
        getDocs(query(collection(db, 'users', uid, 'sharedEntries'), where('ownerId', '==', uid), limit(150))),
      ]);

    const accounts: Account[] = accSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        name: data.name,
        icon: data.icon,
        type: data.type,
        balance: Number(data.balance),
        isDefault: Boolean(data.isDefault),
      };
    });

    const transactions: Transaction[] = txSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        type: data.type,
        amount: Number(data.amount),
        categoryId: data.categoryId,
        accountId: data.accountId,
        toAccountId: data.toAccountId || undefined,
        date: data.date,
        note: data.note || '',
        createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      };
    });

    const budgets: Budget[] = budSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        categoryId: data.categoryId,
        limit: Number(data.limit),
        period: data.period,
      };
    });

    const goals: SavingsGoal[] = goalSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        title: data.title,
        targetAmount: Number(data.targetAmount),
        savedAmount: Number(data.savedAmount),
        deadline: data.deadline,
        icon: data.icon,
      };
    });

    const commitments: Commitment[] = comSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        kind: data.kind,
        title: data.title,
        totalAmount: Number(data.totalAmount),
        paidAmount: Number(data.paidAmount),
        installmentAmount: Number(data.installmentAmount),
        totalCount: Number(data.totalCount),
        paidCount: Number(data.paidCount),
        dueDay: Number(data.dueDay),
        nextDueDate: data.nextDueDate,
        status: data.status,
        accountId: data.accountId,
      };
    });

    const assets: Asset[] = astSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        kind: data.kind,
        title: data.title,
        quantityLabel: data.quantityLabel || '',
        currentValue: Number(data.currentValue),
        updatedDate: data.updatedDate,
      };
    });

    const checks: CheckItem[] = chkSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        direction: data.direction,
        title: data.title,
        counterparty: data.counterparty || '',
        amount: Number(data.amount),
        dueDate: data.dueDate,
        status: data.status,
        accountId: data.accountId,
      };
    });

    const sharedPockets: SharedPocket[] = pocSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        title: data.title,
        description: data.description || '',
        partnerName: data.partnerName,
        icon: data.icon || 'home',
      };
    });

    const sharedEntries: SharedEntry[] = shSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        pocketId: data.pocketId,
        title: data.title,
        amount: Number(data.amount),
        paidBy: data.paidBy === 'partner' ? 'partner' : 'me',
        date: data.date,
        createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      };
    });

    return {
      preferences,
      accounts,
      transactions,
      budgets,
      goals,
      commitments,
      assets,
      checks,
      sharedPockets,
      sharedEntries,
    };
  } catch (err) {
    return handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
  }
}

export async function cloudSavePreferences(uid: string, prefs: UserPreferences) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(prefs.displayName, 80) || 'User',
      lang: prefs.lang,
      theme: prefs.theme,
      currency: prefs.currency,
      finStartDay: Math.max(1, Math.min(28, Math.round(prefs.finStartDay))),
      coachPersona: normalizeCoachPersona(prefs.coachPersona),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function cloudUpsertAccount(uid: string, account: Account, isCreate: boolean) {
  const path = `users/${uid}/accounts/${account.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'accounts', account.id), {
        ...account,
        name: clampString(account.name, 60) || 'Account',
        icon: clampString(account.icon, 24) || 'card',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'accounts', account.id), {
        name: clampString(account.name, 60) || 'Account',
        icon: clampString(account.icon, 24) || 'card',
        type: account.type,
        balance: account.balance,
        isDefault: account.isDefault,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudUpsertTransaction(uid: string, tx: Transaction, isCreate: boolean) {
  const path = `users/${uid}/transactions/${tx.id}`;
  try {
    const payload: Record<string, unknown> = {
      type: tx.type,
      amount: tx.amount,
      categoryId: tx.categoryId,
      accountId: tx.accountId,
      date: tx.date,
      note: clampString(tx.note, 200),
      updatedAt: serverTimestamp(),
    };
    if (tx.toAccountId) payload.toAccountId = tx.toAccountId;

    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'transactions', tx.id), {
        id: tx.id,
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'transactions', tx.id), payload);
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteTransaction(uid: string, txId: string) {
  const path = `users/${uid}/transactions/${txId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'transactions', txId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudUpsertBudget(uid: string, budget: Budget, isCreate: boolean) {
  const path = `users/${uid}/budgets/${budget.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'budgets', budget.id), {
        ...budget,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'budgets', budget.id), {
        categoryId: budget.categoryId,
        limit: budget.limit,
        period: budget.period,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteBudget(uid: string, budgetId: string) {
  const path = `users/${uid}/budgets/${budgetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'budgets', budgetId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudUpsertGoal(uid: string, goal: SavingsGoal, isCreate: boolean) {
  const path = `users/${uid}/goals/${goal.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'goals', goal.id), {
        ...goal,
        title: clampString(goal.title, 80) || 'Goal',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'goals', goal.id), {
        title: clampString(goal.title, 80) || 'Goal',
        targetAmount: goal.targetAmount,
        savedAmount: goal.savedAmount,
        deadline: goal.deadline,
        icon: goal.icon,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteGoal(uid: string, goalId: string) {
  const path = `users/${uid}/goals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'goals', goalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudUpsertCommitment(uid: string, com: Commitment, isCreate: boolean) {
  const path = `users/${uid}/commitments/${com.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'commitments', com.id), {
        ...com,
        title: clampString(com.title, 80) || 'Commitment',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'commitments', com.id), {
        title: clampString(com.title, 80) || 'Commitment',
        totalAmount: com.totalAmount,
        paidAmount: com.paidAmount,
        installmentAmount: com.installmentAmount,
        totalCount: com.totalCount,
        paidCount: com.paidCount,
        dueDay: com.dueDay,
        nextDueDate: com.nextDueDate,
        status: com.status,
        accountId: com.accountId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteCommitment(uid: string, comId: string) {
  const path = `users/${uid}/commitments/${comId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'commitments', comId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudUpsertAsset(uid: string, asset: Asset, isCreate: boolean) {
  const path = `users/${uid}/assets/${asset.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'assets', asset.id), {
        ...asset,
        title: clampString(asset.title, 80) || 'Asset',
        quantityLabel: clampString(asset.quantityLabel, 60),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'assets', asset.id), {
        kind: asset.kind,
        title: clampString(asset.title, 80) || 'Asset',
        quantityLabel: clampString(asset.quantityLabel, 60),
        currentValue: asset.currentValue,
        updatedDate: asset.updatedDate,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteAsset(uid: string, assetId: string) {
  const path = `users/${uid}/assets/${assetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'assets', assetId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudUpsertCheck(uid: string, check: CheckItem, isCreate: boolean) {
  const path = `users/${uid}/checks/${check.id}`;
  try {
    if (isCreate) {
      await setDoc(doc(db, 'users', uid, 'checks', check.id), {
        ...check,
        title: clampString(check.title, 80) || 'Check',
        counterparty: clampString(check.counterparty, 80),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'checks', check.id), {
        title: clampString(check.title, 80) || 'Check',
        counterparty: clampString(check.counterparty, 80),
        amount: check.amount,
        dueDate: check.dueDate,
        status: check.status,
        accountId: check.accountId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudDeleteCheck(uid: string, checkId: string) {
  const path = `users/${uid}/checks/${checkId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'checks', checkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function cloudCreateSharedPocket(uid: string, pocket: SharedPocket) {
  const path = `users/${uid}/sharedPockets/${pocket.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sharedPockets', pocket.id), {
      ...pocket,
      title: clampString(pocket.title, 80) || 'Group',
      description: clampString(pocket.description, 160),
      partnerName: clampString(pocket.partnerName, 60) || 'Partner',
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function cloudCreateSharedEntry(uid: string, entry: SharedEntry) {
  const path = `users/${uid}/sharedEntries/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sharedEntries', entry.id), {
      id: entry.id,
      ownerId: uid,
      pocketId: entry.pocketId,
      title: clampString(entry.title, 80) || 'Shared expense',
      amount: entry.amount,
      paidBy: entry.paidBy,
      date: entry.date,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function cloudDeleteSharedEntry(uid: string, entryId: string) {
  const path = `users/${uid}/sharedEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sharedEntries', entryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
