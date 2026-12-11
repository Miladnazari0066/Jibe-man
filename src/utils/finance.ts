import {
  Account,
  Asset,
  Budget,
  CheckItem,
  CoachPersonaId,
  Commitment,
  CurrencyCode,
  Language,
  ReportPeriodMode,
  SafeSpendResult,
  SavingsGoal,
  SharedEntry,
  Transaction,
  TransactionType,
} from '../types/finance';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function toLatinDigits(input: string): string {
  let out = String(input);
  PERSIAN_DIGITS.forEach((pd, i) => {
    out = out.split(pd).join(String(i));
  });
  ARABIC_DIGITS.forEach((ad, i) => {
    out = out.split(ad).join(String(i));
  });
  return out;
}

export function parseAmountInput(raw: string): number {
  const cleaned = toLatinDigits(raw).replace(/[^\d.]/g, '');
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function formatDigits(value: string | number, lang: Language): string {
  return lang === 'fa' ? toPersianDigits(value) : String(value);
}

export function getCurrencyLabel(currency: CurrencyCode, lang: Language): string {
  switch (currency) {
    case 'TOMAN':
      return lang === 'fa' ? 'تومان' : 'Toman';
    case 'IRR':
      return lang === 'fa' ? 'ریال' : 'IRR';
    case 'USD':
      return lang === 'fa' ? 'دلار' : 'USD';
    case 'EUR':
      return lang === 'fa' ? 'یورو' : 'EUR';
  }
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  lang: Language,
  opts: { showUnit?: boolean; compact?: boolean; signed?: boolean } = {},
): string {
  const { showUnit = true, compact = false, signed = false } = opts;
  const abs = Math.abs(Math.round(amount));
  const prefix = signed ? (amount > 0 ? '+' : amount < 0 ? '−' : '') : amount < 0 ? '−' : '';

  let formattedNum = '';
  if (compact && abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    const rounded = millions >= 10 ? Math.round(millions) : Math.round(millions * 10) / 10;
    if (lang === 'fa') {
      const faNum = toPersianDigits(String(rounded).replace('.', '/'));
      formattedNum = `${faNum} میلیون`;
    } else {
      formattedNum = `${rounded}M`;
    }
    if (!showUnit) return `${prefix}${formattedNum}`;
    return currency === 'USD'
      ? `${prefix}$${rounded}M`
      : currency === 'EUR'
        ? `${prefix}€${rounded}M`
        : `${prefix}${formattedNum} ${getCurrencyLabel(currency, lang)}`;
  }

  if (compact && abs >= 1_000) {
    const thousands = Math.round(abs / 1_000);
    formattedNum =
      lang === 'fa' ? `${toPersianDigits(thousands)} هزار` : `${thousands}K`;
    if (!showUnit) return `${prefix}${formattedNum}`;
    return currency === 'USD'
      ? `${prefix}$${thousands}K`
      : currency === 'EUR'
        ? `${prefix}€${thousands}K`
        : `${prefix}${formattedNum} ${getCurrencyLabel(currency, lang)}`;
  }

  formattedNum = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(abs);
  if (lang === 'fa') {
    formattedNum = toPersianDigits(formattedNum);
  }

  if (!showUnit) return `${prefix}${formattedNum}`;
  if (currency === 'USD') return `${prefix}$${formattedNum}`;
  if (currency === 'EUR') return `${prefix}€${formattedNum}`;
  return `${prefix}${formattedNum} ${getCurrencyLabel(currency, lang)}`;
}

export function amountInWords(
  amount: number,
  currency: CurrencyCode,
  lang: Language,
): string {
  const abs = Math.round(Math.abs(amount));
  if (abs <= 0) return '';
  const unit = getCurrencyLabel(currency, lang);
  if (lang === 'fa') {
    if (abs >= 1_000_000_000) {
      const b = Math.round((abs / 1_000_000_000) * 100) / 100;
      return `${toPersianDigits(b)} میلیارد ${unit}`;
    }
    if (abs >= 1_000_000) {
      const m = Math.round((abs / 1_000_000) * 100) / 100;
      return `${toPersianDigits(m)} میلیون ${unit}`;
    }
    if (abs >= 1_000) {
      const k = Math.round((abs / 1_000) * 10) / 10;
      return `${toPersianDigits(k)} هزار ${unit}`;
    }
    return `${toPersianDigits(abs)} ${unit}`;
  } else {
    if (abs >= 1_000_000_000) {
      const b = Math.round((abs / 1_000_000_000) * 100) / 100;
      return `${b} billion ${unit}`;
    }
    if (abs >= 1_000_000) {
      const m = Math.round((abs / 1_000_000) * 100) / 100;
      return `${m} million ${unit}`;
    }
    if (abs >= 1_000) {
      const k = Math.round((abs / 1_000) * 10) / 10;
      return `${k} thousand ${unit}`;
    }
    return `${abs} ${unit}`;
  }
}

export function todayIsoDate(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatDisplayDate(
  isoDate: string,
  lang: Language,
  opts: { weekday?: boolean; short?: boolean } = {},
): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  try {
    if (lang === 'fa') {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        weekday: opts.weekday ? 'long' : undefined,
        day: 'numeric',
        month: opts.short ? 'short' : 'long',
        year: opts.short ? undefined : 'numeric',
        timeZone: 'UTC',
      }).format(dt);
    }
    return new Intl.DateTimeFormat('en-US', {
      weekday: opts.weekday ? 'short' : undefined,
      month: opts.short ? 'short' : 'long',
      day: 'numeric',
      year: opts.short ? undefined : 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    return isoDate;
  }
}

export function formatNumericDate(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  try {
    if (lang === 'fa') {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'UTC',
      }).format(dt);
    }
    return isoDate.replace(/-/g, '/');
  } catch {
    return isoDate;
  }
}

export function formatTimeFromMs(ms: number, lang: Language): string {
  const dt = new Date(ms || Date.now());
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return formatDigits(`${hh}:${mm}`, lang);
}

export function formatYearMonth(yearMonth: string, lang: Language): string {
  const [y, m] = yearMonth.split('-').map(Number);
  if (!y || !m) return yearMonth;
  const dt = new Date(Date.UTC(y, m - 1, 15, 12, 0, 0));
  try {
    if (lang === 'fa') {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(dt);
    }
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    return yearMonth;
  }
}

export function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  const [y, m] = yearMonth.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

export function getDaysRemainingInCycle(todayIso: string, finStartDay: number): number {
  const [y, m, d] = todayIso.split('-').map(Number);
  const startDay = Math.max(1, Math.min(28, Math.round(finStartDay || 1)));

  let cycleEnd: Date;
  if (d >= startDay) {
    cycleEnd = new Date(Date.UTC(y, m, startDay));
  } else {
    cycleEnd = new Date(Date.UTC(y, m - 1, startDay));
  }
  const todayUtc = new Date(Date.UTC(y, m - 1, d));
  const diffDays = Math.round((cycleEnd.getTime() - todayUtc.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

export function daysUntilDate(fromIso: string, targetIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = targetIso.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function calculateDailySafeSpend(params: {
  account: Account;
  transactions: Transaction[];
  commitments: Commitment[];
  todayIso: string;
  finStartDay: number;
}): SafeSpendResult {
  const { account, transactions, commitments, todayIso, finStartDay } = params;
  const daysLeft = getDaysRemainingInCycle(todayIso, finStartDay);
  const cycleEndIso = shiftIsoDate(todayIso, daysLeft - 1);

  const spentToday = transactions
    .filter(
      (t) =>
        t.accountId === account.id &&
        t.type === 'expense' &&
        t.date === todayIso,
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const upcomingCommitments = commitments
    .filter(
      (c) =>
        c.status === 'active' &&
        c.kind !== 'receivable' &&
        c.accountId === account.id &&
        c.nextDueDate >= todayIso &&
        c.nextDueDate <= cycleEndIso,
    )
    .reduce((sum, c) => sum + c.installmentAmount, 0);

  const balanceStartOfToday = account.balance + spentToday;
  const safePool = balanceStartOfToday - upcomingCommitments;

  if (safePool <= 0) {
    return {
      accountId: account.id,
      accountName: account.name,
      accountBalance: account.balance,
      dailyShare: 0,
      spentToday,
      remainingToday: safePool - spentToday,
      daysLeft,
      upcomingCommitments,
      pct: 100,
      status: 'danger',
    };
  }

  const dailyShare = Math.floor(safePool / daysLeft);
  const remainingToday = dailyShare - spentToday;
  const pct = dailyShare > 0 ? Math.min(100, Math.round((spentToday / dailyShare) * 100)) : 100;

  let status: SafeSpendResult['status'] = 'ok';
  if (remainingToday <= 0) {
    status = 'over';
  } else if (pct >= 80) {
    status = 'warn';
  }

  return {
    accountId: account.id,
    accountName: account.name,
    accountBalance: account.balance,
    dailyShare,
    spentToday,
    remainingToday,
    daysLeft,
    upcomingCommitments,
    pct,
    status,
  };
}

export function findAlternativeAccount(
  accounts: Account[],
  transactions: Transaction[],
  commitments: Commitment[],
  currentAccountId: string,
  todayIso: string,
  finStartDay: number,
): SafeSpendResult | null {
  const candidates = accounts
    .filter((a) => a.id !== currentAccountId)
    .map((account) =>
      calculateDailySafeSpend({
        account,
        transactions,
        commitments,
        todayIso,
        finStartDay,
      }),
    )
    .filter((res) => res.status !== 'danger' && res.remainingToday > 0)
    .sort((a, b) => b.remainingToday - a.remainingToday);

  return candidates[0] ?? null;
}

export function computeMonthlySummary(transactions: Transaction[], yearMonth: string) {
  let income = 0;
  let expense = 0;
  for (const tx of transactions) {
    if (!tx.date.startsWith(yearMonth)) continue;
    if (tx.type === 'income') income += tx.amount;
    if (tx.type === 'expense') expense += tx.amount;
  }
  const net = income - expense;
  const spendRatio = income > 0 ? Math.round((expense / income) * 100) : expense > 0 ? 100 : 0;
  return { income, expense, net, spendRatio };
}

export interface CategoryBreakdownItem {
  categoryId: string;
  spent: number;
  sharePct: number;
  budgetLimit: number | null;
  budgetPct: number | null;
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  budgets: Budget[],
  yearMonth: string,
): CategoryBreakdownItem[] {
  const totals = new Map<string, number>();
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type === 'expense' && tx.date.startsWith(yearMonth)) {
      totalExpense += tx.amount;
      totals.set(tx.categoryId, (totals.get(tx.categoryId) || 0) + tx.amount);
    }
  }

  const budgetMap = new Map<string, number>();
  for (const b of budgets) {
    if (b.period === yearMonth) {
      budgetMap.set(b.categoryId, b.limit);
    }
  }

  const allCategoryIds = new Set([...totals.keys(), ...budgetMap.keys()]);
  const rows: CategoryBreakdownItem[] = [];

  for (const categoryId of allCategoryIds) {
    const spent = totals.get(categoryId) || 0;
    const budgetLimit = budgetMap.get(categoryId) ?? null;
    rows.push({
      categoryId,
      spent,
      sharePct: totalExpense > 0 ? Math.round((spent / totalExpense) * 100) : 0,
      budgetLimit,
      budgetPct:
        budgetLimit && budgetLimit > 0 ? Math.round((spent / budgetLimit) * 100) : null,
    });
  }

  return rows.sort((a, b) => b.spent - a.spent);
}

export interface DailySeriesPoint {
  date: string;
  day: number;
  label?: string;
  expense: number;
  income: number;
}

export function computeDailySeries(transactions: Transaction[], yearMonth: string) {
  const [y, m] = yearMonth.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const points: DailySeriesPoint[] = [];

  const byDate = new Map<string, { expense: number; income: number }>();
  for (const tx of transactions) {
    if (!tx.date.startsWith(yearMonth)) continue;
    const prev = byDate.get(tx.date) || { expense: 0, income: 0 };
    if (tx.type === 'expense') prev.expense += tx.amount;
    if (tx.type === 'income') prev.income += tx.amount;
    byDate.set(tx.date, prev);
  }

  let peakExpenseDay: DailySeriesPoint | null = null;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${yearMonth}-${String(d).padStart(2, '0')}`;
    const entry = byDate.get(date) || { expense: 0, income: 0 };
    const pt = { date, day: d, expense: entry.expense, income: entry.income };
    points.push(pt);
    if (entry.expense > 0 && (!peakExpenseDay || entry.expense > peakExpenseDay.expense)) {
      peakExpenseDay = pt;
    }
  }

  return { points, peakExpenseDay };
}

export function computeReportAggregate(
  transactions: Transaction[],
  budgets: Budget[],
  periodYm: string,
  mode: ReportPeriodMode,
  todayIso: string,
) {
  if (mode === 'daily') {
    const dayTxs = transactions.filter((t) => t.date === todayIso);
    const income = dayTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = dayTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const points: DailySeriesPoint[] = [
      { date: todayIso, day: Number(todayIso.slice(8, 10)), income, expense },
    ];
    const cats = computeCategoryBreakdown(dayTxs, budgets, todayIso.slice(0, 7));
    return { income, expense, net: income - expense, spendRatio: income > 0 ? Math.round((expense / income) * 100) : expense > 0 ? 100 : 0, points, peakDay: expense > 0 ? points[0] : null, categories: cats };
  }

  if (mode === 'weekly') {
    const startIso = shiftIsoDate(todayIso, -6);
    const weekTxs = transactions.filter((t) => t.date >= startIso && t.date <= todayIso);
    const points: DailySeriesPoint[] = [];
    let income = 0;
    let expense = 0;
    let peakDay: DailySeriesPoint | null = null;
    for (let i = 0; i < 7; i++) {
      const dt = shiftIsoDate(startIso, i);
      const dayIncome = weekTxs.filter((t) => t.date === dt && t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const dayExpense = weekTxs.filter((t) => t.date === dt && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      income += dayIncome;
      expense += dayExpense;
      const pt = { date: dt, day: Number(dt.slice(8, 10)), income: dayIncome, expense: dayExpense };
      points.push(pt);
      if (dayExpense > 0 && (!peakDay || dayExpense > peakDay.expense)) peakDay = pt;
    }
    const cats = computeCategoryBreakdown(weekTxs, budgets, todayIso.slice(0, 7));
    return { income, expense, net: income - expense, spendRatio: income > 0 ? Math.round((expense / income) * 100) : expense > 0 ? 100 : 0, points, peakDay, categories: cats };
  }

  if (mode === 'yearly') {
    const year = periodYm.slice(0, 4);
    const yearTxs = transactions.filter((t) => t.date.startsWith(year));
    const points: DailySeriesPoint[] = [];
    let income = 0;
    let expense = 0;
    let peakDay: DailySeriesPoint | null = null;
    for (let m = 1; m <= 12; m++) {
      const ym = `${year}-${String(m).padStart(2, '0')}`;
      const mIncome = yearTxs.filter((t) => t.date.startsWith(ym) && t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const mExpense = yearTxs.filter((t) => t.date.startsWith(ym) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      income += mIncome;
      expense += mExpense;
      const pt = { date: `${ym}-01`, day: m, income: mIncome, expense: mExpense };
      points.push(pt);
      if (mExpense > 0 && (!peakDay || mExpense > peakDay.expense)) peakDay = pt;
    }
    const cats = computeCategoryBreakdown(yearTxs, [], periodYm);
    return { income, expense, net: income - expense, spendRatio: income > 0 ? Math.round((expense / income) * 100) : expense > 0 ? 100 : 0, points, peakDay, categories: cats };
  }

  const summary = computeMonthlySummary(transactions, periodYm);
  const series = computeDailySeries(transactions, periodYm);
  const cats = computeCategoryBreakdown(transactions, budgets, periodYm);
  return { ...summary, points: series.points, peakDay: series.peakExpenseDay, categories: cats };
}

export function computeNetWorth(
  accounts: Account[],
  goals: SavingsGoal[],
  commitments: Commitment[],
  assets: Asset[] = [],
  checks: CheckItem[] = [],
) {
  const liquidTotal = accounts.reduce((s, a) => s + a.balance, 0);
  const assetsTotal = assets.reduce((s, a) => s + a.currentValue, 0);
  const savingsGoalsTotal = goals.reduce((s, g) => s + g.savedAmount, 0);
  const commitmentLiabilities = commitments
    .filter((c) => c.status === 'active' && (c.kind === 'installment' || c.kind === 'loan'))
    .reduce((s, c) => s + Math.max(0, c.totalAmount - c.paidAmount), 0);
  const pendingIssuedChecks = checks
    .filter((c) => c.status === 'pending' && c.direction === 'issued')
    .reduce((s, c) => s + c.amount, 0);
  const pendingReceivedChecks = checks
    .filter((c) => c.status === 'pending' && c.direction === 'received')
    .reduce((s, c) => s + c.amount, 0);

  const liabilitiesTotal = commitmentLiabilities + pendingIssuedChecks;
  const receivablesTotal =
    commitments
      .filter((c) => c.status === 'active' && c.kind === 'receivable')
      .reduce((s, c) => s + Math.max(0, c.totalAmount - c.paidAmount), 0) +
    pendingReceivedChecks;

  return {
    liquidTotal,
    assetsTotal,
    savingsGoalsTotal,
    liabilitiesTotal,
    receivablesTotal,
    netWorth: liquidTotal + assetsTotal + receivablesTotal - liabilitiesTotal,
  };
}

export function evaluateHandbrakePurchase(params: {
  price: number;
  safeSpend: SafeSpendResult | null;
  totalLiquid: number;
  pendingLiabilities: number;
}): {
  verdict: 'safe' | 'caution' | 'stop';
  daysOfAllowance: number;
  projectedRemainingToday: number;
  projectedDailyShare: number;
  liquidSharePct: number;
} {
  const { price, safeSpend, totalLiquid, pendingLiabilities } = params;
  const freeLiquid = Math.max(0, totalLiquid - pendingLiabilities);
  const dailyShare = safeSpend?.dailyShare || 0;
  const daysLeft = safeSpend?.daysLeft || 1;
  const remainingToday = safeSpend?.remainingToday || 0;

  const daysOfAllowance = dailyShare > 0 ? Math.round((price / dailyShare) * 10) / 10 : price > 0 ? 99 : 0;
  const projectedRemainingToday = remainingToday - price;
  const projectedDailyShare = Math.max(
    0,
    Math.floor(((safeSpend?.accountBalance ?? totalLiquid) - (safeSpend?.upcomingCommitments ?? 0) - price) / daysLeft),
  );
  const liquidSharePct = freeLiquid > 0 ? Math.min(100, Math.round((price / freeLiquid) * 100)) : 100;

  let verdict: 'safe' | 'caution' | 'stop' = 'safe';
  if (price > freeLiquid || liquidSharePct > 45 || (dailyShare > 0 && daysOfAllowance > Math.max(3, daysLeft * 0.5))) {
    verdict = 'stop';
  } else if (price > remainingToday || liquidSharePct > 20) {
    verdict = 'caution';
  }

  return {
    verdict,
    daysOfAllowance,
    projectedRemainingToday,
    projectedDailyShare,
    liquidSharePct,
  };
}

export interface InflationRow {
  categoryId: string;
  currentSpent: number;
  previousSpent: number;
  changePct: number;
}

export function computePersonalInflation(
  transactions: Transaction[],
  currentYm: string,
  previousYm: string,
): { overallPct: number; currentTotal: number; previousTotal: number; rows: InflationRow[] } {
  const curMap = new Map<string, number>();
  const prevMap = new Map<string, number>();
  let currentTotal = 0;
  let previousTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (tx.date.startsWith(currentYm)) {
      currentTotal += tx.amount;
      curMap.set(tx.categoryId, (curMap.get(tx.categoryId) || 0) + tx.amount);
    } else if (tx.date.startsWith(previousYm)) {
      previousTotal += tx.amount;
      prevMap.set(tx.categoryId, (prevMap.get(tx.categoryId) || 0) + tx.amount);
    }
  }

  const allCats = new Set([...curMap.keys(), ...prevMap.keys()]);
  const rows: InflationRow[] = [];
  for (const categoryId of allCats) {
    const cur = curMap.get(categoryId) || 0;
    const prev = prevMap.get(categoryId) || 0;
    const changePct = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : cur > 0 ? 100 : 0;
    rows.push({ categoryId, currentSpent: cur, previousSpent: prev, changePct });
  }
  rows.sort((a, b) => b.currentSpent - a.currentSpent);

  const overallPct =
    previousTotal > 0 ? Math.round(((currentTotal - previousTotal) / previousTotal) * 100) : 0;
  return { overallPct, currentTotal, previousTotal, rows };
}

export function computeSharedPocketSummary(entries: SharedEntry[]) {
  let myPaid = 0;
  let partnerPaid = 0;
  for (const e of entries) {
    if (e.paidBy === 'me') myPaid += e.amount;
    else partnerPaid += e.amount;
  }
  const total = myPaid + partnerPaid;
  const equalShare = total / 2;
  // Positive = partner owes me; negative = I owe partner
  const netSettlement = Math.round(myPaid - equalShare);
  return { total, myPaid, partnerPaid, equalShare: Math.round(equalShare), netSettlement };
}

export function generateCoachAdvice(params: {
  persona: CoachPersonaId;
  safeSpend: SafeSpendResult | null;
  monthlyIncome: number;
  monthlyExpense: number;
  totalLiquid: number;
  currency: CurrencyCode;
  lang: Language;
}): { name: string; role: string; avatar: string; headline: string; message: string } {
  const { persona, safeSpend, monthlyIncome, monthlyExpense, totalLiquid, currency, lang } = params;
  const isOver = safeSpend?.status === 'over' || safeSpend?.status === 'danger';
  const savingsRatio = monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0;
  const liquidFormatted = formatMoney(totalLiquid, currency, lang, { compact: true });

  if (persona === 'dara') {
    return {
      name: lang === 'fa' ? 'دارا' : 'Dara',
      role: lang === 'fa' ? 'تحلیلگر مالی تو' : 'Your Financial Analyst',
      avatar: '🧠',
      headline: lang === 'fa' ? 'تحلیل آرام و دقیق دوره' : 'Calm Cycle Analysis',
      message: isOver
        ? lang === 'fa'
          ? `امروز سقف روزانه کمی رد شده، اما با نقدینگی ${liquidFormatted} هنوز تعادل دوره حفظ می‌شه؛ فردا سبک‌تر خرج کن.`
          : `Today's daily allowance was crossed, yet with ${liquidFormatted} liquid your cycle balance remains recoverable tomorrow.`
        : lang === 'fa'
          ? `نسبت پس‌انداز این ماه ${toPersianDigits(Math.max(0, savingsRatio))}٪ است. روند هزینه کاملاً تحت کنترل است.`
          : `Your savings rate sits at ${Math.max(0, savingsRatio)}% this month. Spending velocity is well within bounds.`,
    };
  }

  if (persona === 'sara') {
    return {
      name: lang === 'fa' ? 'سارا' : 'Sara',
      role: lang === 'fa' ? 'همراه مالی تو' : 'Your Supportive Guide',
      avatar: '✨',
      headline: lang === 'fa' ? 'قدم‌های مطمئن' : 'Steady Progress',
      message: isOver
        ? lang === 'fa'
          ? 'اشکالی نداره رفیق، روزهای شلوغ پیش میاد! فردا با یک قدم کوچک دوباره روی ریل برمی‌گردیم 💚'
          : 'No stress — busy days happen! A lighter day tomorrow brings your cycle pace right back on track.'
        : lang === 'fa'
          ? `آفرین! مدیریت جیبت با ${liquidFormatted} موجودی فوق‌العاده است؛ می‌تونی بخشی رو به هدفهات اضافه کنی 🌟`
          : `Great job keeping ${liquidFormatted} healthy! Consider moving a small slice toward one of your savings goals.`,
    };
  }

  if (persona === 'strict') {
    return {
      name: lang === 'fa' ? 'مربی جدی' : 'Coach Iron',
      role: lang === 'fa' ? 'مربی انضباط مالی' : 'Discipline Coach',
      avatar: '🎯',
      headline: lang === 'fa' ? 'گزارش انضباط مالی' : 'Discipline Check',
      message: isOver
        ? lang === 'fa'
          ? 'هشدار! سقف مجاز امروز پر شده. تا پایان شب خرج غیرضروری را متوقف کن و قبل از خرید بعدی ترمز دستی بزن.'
          : 'Alert: daily allowance reached. Freeze non-essential purchases until tomorrow and run Smart Handbrake before buying.'
        : lang === 'fa'
          ? `انضباط عالی! تا این لحظه ${toPersianDigits(Math.max(0, savingsRatio))}٪ مازاد درآمد حفظ شده؛ همین خط را نگه دار.`
          : `Solid discipline: ${Math.max(0, savingsRatio)}% surplus preserved so far. Keep non-essential spending locked down.`,
    };
  }

  // Default: Parsa (matches the recording!)
  return {
    name: lang === 'fa' ? 'پارسا' : 'Parsa',
    role: lang === 'fa' ? 'مربی مالی تو' : 'Your Financial Coach',
    avatar: '😎',
    headline: lang === 'fa' ? 'نبض جیب' : 'Pocket Pulse',
    message: isOver
      ? lang === 'fa'
        ? `عجب جیب پر ملاتی 😎 با اینکه سهم امروز پر شد، کلیت وضعیتت با ${liquidFormatted} عالیه؛ فردا جبران می‌کنیم!`
        : `Looking strong with ${liquidFormatted} total! Today's daily cap is full, so let's cruise light tomorrow and bounce back.`
      : lang === 'fa'
        ? 'عجب جیب پر ملاتی 😎 همین‌جوری ادامه بده گرگ وال‌استریت باید پیشت کارآموزی کنه'
        : 'Now that is a sharp wallet 😎 Keep this pace up and Wall Street will be asking you for tips.',
  };
}

export function filterTransactions(
  transactions: Transaction[],
  filters: {
    query?: string;
    type?: TransactionType | 'all';
    categoryId?: string;
    accountId?: string;
  },
): Transaction[] {
  const q = (filters.query || '').trim().toLowerCase();
  const qLatin = toLatinDigits(q);

  return [...transactions]
    .filter((tx) => {
      if (filters.type && filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.categoryId && filters.categoryId !== 'all' && tx.categoryId !== filters.categoryId) {
        return false;
      }
      if (filters.accountId && filters.accountId !== 'all' && tx.accountId !== filters.accountId && tx.toAccountId !== filters.accountId) {
        return false;
      }
      if (q) {
        const noteMatch = tx.note.toLowerCase().includes(q);
        const amtMatch = String(tx.amount).includes(qLatin);
        const dateMatch = tx.date.includes(qLatin);
        const catMatch = tx.categoryId.toLowerCase().includes(q);
        if (!noteMatch && !amtMatch && !dateMatch && !catMatch) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAtMs - a.createdAtMs;
    });
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportTransactionsCsv(
  transactions: Transaction[],
  accounts: Account[],
  getCategoryLabel: (id: string) => string,
  lang: Language,
): string {
  const accMap = new Map(accounts.map((a) => [a.id, a.name]));
  const headers =
    lang === 'fa'
      ? ['تاریخ', 'نوع', 'مبلغ', 'دسته‌بندی', 'حساب', 'توضیح']
      : ['Date', 'Type', 'Amount', 'Category', 'Account', 'Note'];

  const rows = transactions.map((tx) => [
    tx.date,
    tx.type,
    String(tx.amount),
    getCategoryLabel(tx.categoryId),
    accMap.get(tx.accountId) || tx.accountId,
    tx.note,
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return '\uFEFF' + lines.join('\r\n');
}

export function validateTransactionInput(input: {
  amount: number;
  categoryId: string;
  accountId: string;
  toAccountId?: string;
  type: TransactionType;
  date: string;
  note: string;
}): { ok: boolean; errorKey?: 'invalid_amount' | 'missing_account' | 'same_account' | 'invalid_date' | 'note_too_long' } {
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 1_000_000_000_000) {
    return { ok: false, errorKey: 'invalid_amount' };
  }
  if (!input.accountId) {
    return { ok: false, errorKey: 'missing_account' };
  }
  if (input.type === 'transfer' && (!input.toAccountId || input.toAccountId === input.accountId)) {
    return { ok: false, errorKey: 'same_account' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return { ok: false, errorKey: 'invalid_date' };
  }
  if (input.note.length > 200) {
    return { ok: false, errorKey: 'note_too_long' };
  }
  return { ok: true };
}
