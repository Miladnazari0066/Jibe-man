import test from 'node:test';
import assert from 'node:assert/strict';
import {
  amountInWords,
  calculateDailySafeSpend,
  computeCategoryBreakdown,
  computeDailySeries,
  computeMonthlySummary,
  computeNetWorth,
  computePersonalInflation,
  computeReportAggregate,
  computeSharedPocketSummary,
  evaluateHandbrakePurchase,
  exportTransactionsCsv,
  filterTransactions,
  findAlternativeAccount,
  formatMoney,
  getDaysRemainingInCycle,
  parseAmountInput,
  toLatinDigits,
  toPersianDigits,
  validateTransactionInput,
} from './finance';
import { Account, Asset, Budget, CheckItem, Commitment, SavingsGoal, SharedEntry, Transaction } from '../types/finance';

test('digit conversion normalizes Persian and Arabic numerals cleanly', () => {
  assert.equal(toPersianDigits('12345678'), '۱۲۳۴۵۶۷۸');
  assert.equal(toLatinDigits('۱۲۳٬۴۵۶'), '123٬456');
  assert.equal(parseAmountInput('۲۵۰,۰۰۰'), 250000);
  assert.equal(parseAmountInput('abc'), 0);
});

test('money formatting and amount in words work in FA and EN', () => {
  assert.equal(formatMoney(250000, 'TOMAN', 'en'), '250,000 Toman');
  assert.equal(formatMoney(250000, 'USD', 'en'), '$250,000');
  assert.equal(formatMoney(250000, 'TOMAN', 'fa'), '۲۵۰,۰۰۰ تومان');
  assert.equal(formatMoney(3_300_000, 'TOMAN', 'fa', { compact: true, showUnit: false }), '۳/۳ میلیون');
  assert.equal(amountInWords(2500000, 'TOMAN', 'en'), '2.5 million Toman');
  assert.equal(amountInWords(250000, 'TOMAN', 'fa'), '۲۵۰ هزار تومان');
});

test('daily safe-to-spend handles ok, warn, over, danger, and alternative accounts', () => {
  const accounts: Account[] = [
    { id: 'acc_main', name: 'Main Card', icon: 'card', type: 'card', balance: 4_000_000, isDefault: true },
    { id: 'acc_cash', name: 'Wallet', icon: 'wallet', type: 'cash', balance: 9_000_000, isDefault: false },
  ];
  const transactions: Transaction[] = [
    {
      id: 'tx1',
      type: 'expense',
      amount: 100_000,
      categoryId: 'food',
      accountId: 'acc_main',
      date: '2026-12-10',
      note: 'Lunch',
      createdAtMs: 1000,
    },
  ];
  const commitments: Commitment[] = [
    {
      id: 'c1',
      kind: 'installment',
      title: 'Phone',
      totalAmount: 10_000_000,
      paidAmount: 8_000_000,
      installmentAmount: 1_000_000,
      totalCount: 10,
      paidCount: 8,
      dueDay: 15,
      nextDueDate: '2026-12-15',
      status: 'active',
      accountId: 'acc_main',
    },
  ];

  const days = getDaysRemainingInCycle('2026-12-10', 1);
  assert.ok(days >= 1);

  const res = calculateDailySafeSpend({
    account: accounts[0],
    transactions,
    commitments,
    todayIso: '2026-12-10',
    finStartDay: 1,
  });

  assert.equal(res.spentToday, 100_000);
  assert.equal(res.upcomingCommitments, 1_000_000);
  assert.equal(res.status, 'ok');
  assert.equal(res.remainingToday, res.dailyShare - 100_000);

  const brokeAccount: Account = { ...accounts[0], balance: 200_000 };
  const dangerRes = calculateDailySafeSpend({
    account: brokeAccount,
    transactions,
    commitments,
    todayIso: '2026-12-10',
    finStartDay: 1,
  });
  assert.equal(dangerRes.status, 'danger');

  const alt = findAlternativeAccount(
    [brokeAccount, accounts[1]],
    transactions,
    commitments,
    'acc_main',
    '2026-12-10',
    1,
  );
  assert.equal(alt?.accountId, 'acc_cash');
});

test('monthly summary, category breakdown, daily series, and net worth with assets & checks compute accurately', () => {
  const txs: Transaction[] = [
    { id: '1', type: 'income', amount: 20_000_000, categoryId: 'salary', accountId: 'a1', date: '2026-12-01', note: 'Salary', createdAtMs: 1 },
    { id: '2', type: 'expense', amount: 1_200_000, categoryId: 'food', accountId: 'a1', date: '2026-12-03', note: 'Dinner', createdAtMs: 2 },
    { id: '3', type: 'expense', amount: 3_800_000, categoryId: 'groceries', accountId: 'a1', date: '2026-12-05', note: 'Supermarket', createdAtMs: 3 },
  ];
  const budgets: Budget[] = [
    { id: 'b1', categoryId: 'food', limit: 2_000_000, period: '2026-12' },
  ];

  const monthly = computeMonthlySummary(txs, '2026-12');
  assert.equal(monthly.income, 20_000_000);
  assert.equal(monthly.expense, 5_000_000);
  assert.equal(monthly.net, 15_000_000);
  assert.equal(monthly.spendRatio, 25);

  const cats = computeCategoryBreakdown(txs, budgets, '2026-12');
  assert.equal(cats[0].categoryId, 'groceries');
  assert.equal(cats[0].sharePct, 76);
  assert.equal(cats[1].budgetPct, 60);

  const series = computeDailySeries(txs, '2026-12');
  assert.equal(series.points.length, 31);
  assert.equal(series.peakExpenseDay?.date, '2026-12-05');
  assert.equal(series.peakExpenseDay?.expense, 3_800_000);

  const yearly = computeReportAggregate(txs, budgets, '2026-12', 'yearly', '2026-12-10');
  assert.equal(yearly.points.length, 12);
  assert.equal(yearly.income, 20_000_000);

  const accounts: Account[] = [{ id: 'a1', name: 'Bank', icon: 'bank', type: 'bank', balance: 15_000_000, isDefault: true }];
  const goals: SavingsGoal[] = [{ id: 'g1', title: 'Emergency', targetAmount: 10_000_000, savedAmount: 4_000_000, deadline: '2027-01-01', icon: 'shield' }];
  const commitments: Commitment[] = [
    { id: 'c1', kind: 'loan', title: 'Car', totalAmount: 10_000_000, paidAmount: 5_000_000, installmentAmount: 1_000_000, totalCount: 10, paidCount: 5, dueDay: 10, nextDueDate: '2026-12-20', status: 'active', accountId: 'a1' },
    { id: 'c2', kind: 'receivable', title: 'Friend', totalAmount: 2_000_000, paidAmount: 0, installmentAmount: 2_000_000, totalCount: 1, paidCount: 0, dueDay: 25, nextDueDate: '2026-12-25', status: 'active', accountId: 'a1' },
  ];
  const assets: Asset[] = [
    { id: 'ast1', kind: 'gold', title: 'Gold', quantityLabel: '2g', currentValue: 10_000_000, updatedDate: '2026-12-10' },
  ];
  const checks: CheckItem[] = [
    { id: 'chk1', direction: 'issued', title: 'Rent Check', counterparty: 'Owner', amount: 3_000_000, dueDate: '2026-12-20', status: 'pending', accountId: 'a1' },
  ];
  const nw = computeNetWorth(accounts, goals, commitments, assets, checks);
  assert.equal(nw.assetsTotal, 10_000_000);
  assert.equal(nw.liabilitiesTotal, 8_000_000);
  assert.equal(nw.netWorth, 15_000_000 + 10_000_000 + 2_000_000 - 8_000_000);
});

test('handbrake, personal inflation, and shared pocket settlement calculate accurately', () => {
  const evalStop = evaluateHandbrakePurchase({
    price: 20_000_000,
    safeSpend: {
      accountId: 'a1',
      accountName: 'Main',
      accountBalance: 24_000_000,
      dailyShare: 2_000_000,
      spentToday: 0,
      remainingToday: 2_000_000,
      daysLeft: 12,
      upcomingCommitments: 0,
      pct: 0,
      status: 'ok',
    },
    totalLiquid: 24_000_000,
    pendingLiabilities: 4_000_000,
  });
  assert.equal(evalStop.verdict, 'stop');

  const txs: Transaction[] = [
    { id: '1', type: 'expense', amount: 1_200_000, categoryId: 'food', accountId: 'a1', date: '2026-12-03', note: 'Dec', createdAtMs: 2 },
    { id: '2', type: 'expense', amount: 1_000_000, categoryId: 'food', accountId: 'a1', date: '2026-11-03', note: 'Nov', createdAtMs: 1 },
  ];
  const inf = computePersonalInflation(txs, '2026-12', '2026-11');
  assert.equal(inf.overallPct, 20);
  assert.equal(inf.rows[0].changePct, 20);

  const entries: SharedEntry[] = [
    { id: 's1', pocketId: 'p1', title: 'Rent', amount: 10_000_000, paidBy: 'me', date: '2026-12-01', createdAtMs: 1 },
    { id: 's2', pocketId: 'p1', title: 'Groceries', amount: 4_000_000, paidBy: 'partner', date: '2026-12-02', createdAtMs: 2 },
  ];
  const pocket = computeSharedPocketSummary(entries);
  assert.equal(pocket.total, 14_000_000);
  assert.equal(pocket.netSettlement, 3_000_000);
});

test('transaction filtering, CSV export, and validation enforce constraints', () => {
  const txs: Transaction[] = [
    { id: '1', type: 'expense', amount: 50000, categoryId: 'food', accountId: 'a1', date: '2026-12-10', note: 'Coffee, "latte"', createdAtMs: 2 },
    { id: '2', type: 'income', amount: 1000000, categoryId: 'salary', accountId: 'a2', date: '2026-12-09', note: 'Bonus', createdAtMs: 1 },
  ];
  const filtered = filterTransactions(txs, { query: 'coffee', type: 'expense' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '1');

  const csv = exportTransactionsCsv(
    filtered,
    [{ id: 'a1', name: 'Main Card', icon: 'card', type: 'card', balance: 100, isDefault: true }],
    (id) => id,
    'en',
  );
  assert.ok(csv.includes('"Coffee, ""latte"""'));

  assert.equal(
    validateTransactionInput({ amount: 0, categoryId: 'food', accountId: 'a1', type: 'expense', date: '2026-12-10', note: '' }).errorKey,
    'invalid_amount',
  );
  assert.equal(
    validateTransactionInput({ amount: 100, categoryId: 'transfer', accountId: 'a1', toAccountId: 'a1', type: 'transfer', date: '2026-12-10', note: '' }).errorKey,
    'same_account',
  );
});
