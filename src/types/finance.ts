export type Language = 'fa' | 'en';
export type ThemeMode = 'light' | 'dark';
export type CurrencyCode = 'TOMAN' | 'IRR' | 'USD' | 'EUR';
export type CoachPersonaId = 'parsa' | 'dara' | 'sara' | 'strict';

export type AccountType = 'bank' | 'cash' | 'savings' | 'card';
export type TransactionType = 'expense' | 'income' | 'transfer';
export type CommitmentKind = 'installment' | 'loan' | 'receivable' | 'recurring';
export type CommitmentStatus = 'active' | 'completed';

export type AssetKind = 'gold' | 'currency' | 'stock' | 'vehicle' | 'property' | 'other';
export type CheckDirection = 'issued' | 'received';
export type CheckStatus = 'pending' | 'cleared';

export type ReportPeriodMode = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type MainTab = 'today' | 'tx' | 'report' | 'more';
export type MoreSubView =
  | 'hub'
  | 'jibema'
  | 'budgets'
  | 'goals'
  | 'handbrake'
  | 'inflation'
  | 'savings'
  | 'commitments'
  | 'checks'
  | 'accounts'
  | 'assets'
  | 'networth'
  | 'compare'
  | 'coach'
  | 'profile';

export interface UserPreferences {
  displayName: string;
  lang: Language;
  theme: ThemeMode;
  currency: CurrencyCode;
  finStartDay: number;
  coachPersona: CoachPersonaId;
}

export interface Account {
  id: string;
  name: string;
  icon: string;
  type: AccountType;
  balance: number;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  accountId: string;
  toAccountId?: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAtMs: number;
}

export interface Budget {
  id: string;
  categoryId: string;
  limit: number;
  period: string; // YYYY-MM
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string; // YYYY-MM-DD
  icon: string;
}

export interface Commitment {
  id: string;
  kind: CommitmentKind;
  title: string;
  totalAmount: number;
  paidAmount: number;
  installmentAmount: number;
  totalCount: number;
  paidCount: number;
  dueDay: number;
  nextDueDate: string; // YYYY-MM-DD
  status: CommitmentStatus;
  accountId: string;
}

export interface Asset {
  id: string;
  kind: AssetKind;
  title: string;
  quantityLabel: string;
  currentValue: number;
  updatedDate: string; // YYYY-MM-DD
}

export interface CheckItem {
  id: string;
  direction: CheckDirection;
  title: string;
  counterparty: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: CheckStatus;
  accountId: string;
}

export interface SharedPocket {
  id: string;
  title: string;
  description: string;
  partnerName: string;
  icon: string;
}

export interface SharedEntry {
  id: string;
  pocketId: string;
  title: string;
  amount: number;
  paidBy: 'me' | 'partner';
  date: string; // YYYY-MM-DD
  createdAtMs: number;
}

export interface CategoryDef {
  id: string;
  type: 'expense' | 'income' | 'transfer';
  labelFa: string;
  labelEn: string;
  iconName: string;
  color: string;
}

export interface SafeSpendResult {
  accountId: string;
  accountName: string;
  accountBalance: number;
  dailyShare: number;
  spentToday: number;
  remainingToday: number;
  daysLeft: number;
  upcomingCommitments: number;
  pct: number;
  status: 'ok' | 'warn' | 'over' | 'danger';
}

export interface WorkspaceData {
  preferences: UserPreferences;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  commitments: Commitment[];
  assets: Asset[];
  checks: CheckItem[];
  sharedPockets: SharedPocket[];
  sharedEntries: SharedEntry[];
}
