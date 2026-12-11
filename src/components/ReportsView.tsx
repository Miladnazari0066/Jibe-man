import React, { useMemo, useState } from 'react';
import { BarChart3, ChevronLeft, ChevronRight, Lightbulb, TrendingDown } from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { Translations } from '../i18n/translations';
import {
  Budget,
  CurrencyCode,
  Language,
  ReportPeriodMode,
  Transaction,
} from '../types/finance';
import {
  computeReportAggregate,
  formatDigits,
  formatDisplayDate,
  formatMoney,
  formatYearMonth,
  shiftIsoDate,
  shiftYearMonth,
  todayIsoDate,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  t: Translations;
  lang: Language;
  currency: CurrencyCode;
  transactions: Transaction[];
  budgets: Budget[];
}

export const ReportsView: React.FC<Props> = ({
  t,
  lang,
  currency,
  transactions,
  budgets,
}) => {
  const [mode, setMode] = useState<ReportPeriodMode>('monthly');
  const [periodYm, setPeriodYm] = useState(() => todayIsoDate().slice(0, 7));
  const [anchorDate, setAnchorDate] = useState(() => todayIsoDate());
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeCatId, setActiveCatId] = useState<string | null>(null);

  const report = useMemo(
    () => computeReportAggregate(transactions, budgets, periodYm, mode, anchorDate),
    [transactions, budgets, periodYm, mode, anchorDate],
  );

  const maxBar = useMemo(() => {
    let max = 0;
    for (const pt of report.points) {
      if (pt.expense > max) max = pt.expense;
      if (pt.income > max) max = pt.income;
    }
    return max || 1;
  }, [report]);

  const PrevIcon = lang === 'fa' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  const handleStep = (delta: -1 | 1) => {
    setSelectedIndex(null);
    if (mode === 'daily') {
      setAnchorDate((d) => shiftIsoDate(d, delta));
    } else if (mode === 'weekly') {
      setAnchorDate((d) => shiftIsoDate(d, delta * 7));
    } else if (mode === 'yearly') {
      setPeriodYm((ym) => shiftYearMonth(ym, delta * 12));
    } else {
      setPeriodYm((ym) => shiftYearMonth(ym, delta));
    }
  };

  const periodLabel = useMemo(() => {
    if (mode === 'daily') return formatDisplayDate(anchorDate, lang, { weekday: true });
    if (mode === 'weekly') {
      return `${formatDisplayDate(shiftIsoDate(anchorDate, -6), lang, { short: true })} – ${formatDisplayDate(anchorDate, lang, { short: true })}`;
    }
    if (mode === 'yearly') return formatDigits(periodYm.slice(0, 4), lang);
    return formatYearMonth(periodYm, lang);
  }, [mode, anchorDate, periodYm, lang]);

  const savingsRate =
    report.income > 0
      ? Math.max(0, Math.round(((report.income - report.expense) / report.income) * 100))
      : 0;

  const insightText =
    report.income === 0 && report.expense === 0
      ? t.noDataPeriod
      : report.spendRatio <= 70
        ? t.insightPositive
        : report.spendRatio <= 95
          ? t.insightBalanced
          : t.insightOverspend;

  const insightTone =
    report.income === 0 && report.expense === 0
      ? 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
      : report.spendRatio <= 70
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        : report.spendRatio <= 95
          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
          : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20';

  const activePoint =
    selectedIndex !== null && report.points[selectedIndex]
      ? report.points[selectedIndex]
      : report.peakDay || null;

  // Donut segments for Category Breakdown
  const donutSegments = useMemo(() => {
    const total = report.categories.reduce((s, c) => s + c.spent, 0);
    if (total <= 0) return [];
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;
    return report.categories.slice(0, 7).map((row) => {
      const cat = getCategoryById(row.categoryId);
      const fraction = row.spent / total;
      const strokeLength = fraction * circumference;
      const offset = -cumulative * circumference;
      cumulative += fraction;
      return {
        row,
        cat,
        strokeLength,
        offset,
        circumference,
        radius,
      };
    });
  }, [report.categories]);

  const activeDonutCat = activeCatId
    ? report.categories.find((c) => c.categoryId === activeCatId) || null
    : null;

  return (
    <div className="space-y-5">
      {/* Header + Unified Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[14px] jib-surface text-[#007AFF] dark:text-[#409CFF] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {t.reportsTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.reportsSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label={t.prevPeriod}
            className="w-9 h-9 rounded-full jib-surface flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-white/15 jib-transition cursor-pointer"
          >
            <PrevIcon className="w-4 h-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-extrabold text-slate-900 dark:text-white px-2">
            {periodLabel}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label={t.nextPeriod}
            className="w-9 h-9 rounded-full jib-surface flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-white/15 jib-transition cursor-pointer"
          >
            <NextIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* iOS Liquid Glass Timeframe Segmented Bar */}
      <div className="jib-surface rounded-full p-1 grid grid-cols-4 gap-1">
        {(
          [
            ['daily', t.periodDaily],
            ['weekly', t.periodWeekly],
            ['monthly', t.periodMonthly],
            ['yearly', t.periodYearly],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setMode(key);
              setSelectedIndex(null);
            }}
            aria-pressed={mode === key}
            className={`py-2 rounded-full text-xs font-extrabold jib-transition whitespace-nowrap cursor-pointer ${
              mode === key
                ? 'bg-white/95 dark:bg-white/[0.18] text-[#007AFF] dark:text-[#409CFF] shadow-sm ring-1 ring-black/[0.04] dark:ring-white/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/[0.05]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Unified 4-Metric KPI Strip */}
      <section className="jib-surface rounded-[28px] p-5 grid grid-cols-2 lg:grid-cols-4">
        <div className="pe-3 pb-3 lg:pb-0 lg:pe-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.incomeLabel}
          </div>
          <div className="mt-1 text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatMoney(report.income, currency, lang, { compact: true })}
          </div>
        </div>

        <div className="border-s jib-divider ps-3 pb-3 lg:pb-0 lg:px-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.expenseLabel}
          </div>
          <div className="mt-1 text-lg sm:text-xl font-black text-rose-600 dark:text-rose-400 tabular-nums">
            {formatMoney(report.expense, currency, lang, { compact: true })}
          </div>
        </div>

        <div className="pe-3 lg:border-s jib-divider lg:px-4 pt-3 lg:pt-0 border-t lg:border-t-0">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.netBalanceLabel}
          </div>
          <div
            dir={lang === 'en' ? 'ltr' : undefined}
            className={`mt-1 text-lg sm:text-xl font-black tabular-nums ${
              report.net >= 0
                ? 'text-slate-900 dark:text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatMoney(report.net, currency, lang, { compact: true, signed: report.net !== 0 })}
          </div>
        </div>

        <div className="border-s jib-divider ps-3 lg:ps-4 pt-3 lg:pt-0 border-t lg:border-t-0">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.savingsRateLabel}
          </div>
          <div className="mt-1 text-lg sm:text-xl font-black text-indigo-600 dark:text-indigo-300 tabular-nums">
            {formatDigits(savingsRate, lang)}%
          </div>
        </div>
      </section>

      {/* Interactive Trend Chart + Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-8 jib-surface rounded-[28px] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.dailyTrendTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t.tapBarHint}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                {t.incomeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" aria-hidden="true" />
                {t.expenseLabel}
              </span>
            </div>
          </div>

          {/* Interactive Selected Point Readout */}
          {activePoint && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl jib-subtile flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {formatDisplayDate(activePoint.date, lang, { short: true })}
              </span>
              <div className="flex items-center gap-4 tabular-nums font-extrabold">
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{formatMoney(activePoint.income, currency, lang, { compact: true, showUnit: false })}
                </span>
                <span className="text-rose-600 dark:text-rose-400">
                  −{formatMoney(activePoint.expense, currency, lang, { compact: true, showUnit: false })}
                </span>
              </div>
            </div>
          )}

          <div dir="ltr" className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 680 220"
              className="w-full min-w-[440px] h-52"
              role="img"
              aria-label={t.dailyTrendTitle}
            >
              {/* Y-Axis gridlines & formatted ticks */}
              {[1, 0.5, 0].map((ratio) => {
                const y = Math.round(18 + (1 - ratio) * 164);
                const val = Math.round(maxBar * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1="74"
                      y1={y}
                      x2="672"
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity={ratio === 0 ? 0.16 : 0.08}
                      strokeDasharray={ratio === 0 ? undefined : '4 4'}
                    />
                    <text
                      x="66"
                      y={y + 4}
                      direction={lang === 'fa' ? 'rtl' : 'ltr'}
                      textAnchor={lang === 'fa' ? 'start' : 'end'}
                      fontSize="10"
                      fill="currentColor"
                      opacity="0.55"
                    >
                      {val === 0
                        ? formatDigits(0, lang)
                        : formatMoney(val, currency, lang, { compact: true, showUnit: false })}
                    </text>
                  </g>
                );
              })}

              {report.points.map((pt, idx) => {
                const plotW = 594;
                const slotW = plotW / Math.max(1, report.points.length);
                const xStart = 76 + idx * slotW;
                const barAreaX = xStart + Math.max(2, slotW * 0.14);
                const barW = Math.min(20, Math.max(4, (slotW * 0.72 - 2) / 2));
                const incH = Math.round((pt.income / maxBar) * 164);
                const expH = Math.round((pt.expense / maxBar) * 164);
                const showTick =
                  report.points.length <= 12 || pt.day === 1 || pt.day % 5 === 0;
                const isSelected = selectedIndex === idx;

                return (
                  <g
                    key={pt.date}
                    onClick={() => setSelectedIndex(idx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={xStart}
                      y={12}
                      width={slotW}
                      height={176}
                      rx="6"
                      fill="currentColor"
                      fillOpacity={isSelected ? 0.06 : 0}
                    />
                    {pt.income > 0 && (
                      <rect
                        x={barAreaX}
                        y={182 - incH}
                        width={barW}
                        height={Math.max(4, incH)}
                        rx="3"
                        fill="#10b981"
                        opacity={selectedIndex !== null && !isSelected ? 0.45 : 1}
                      >
                        <title>{`${pt.date} · ${t.incomeLabel}: ${pt.income}`}</title>
                      </rect>
                    )}
                    {pt.expense > 0 && (
                      <rect
                        x={barAreaX + barW + 2}
                        y={182 - expH}
                        width={barW}
                        height={Math.max(4, expH)}
                        rx="3"
                        fill="#f43f5e"
                        opacity={selectedIndex !== null && !isSelected ? 0.45 : 1}
                      >
                        <title>{`${pt.date} · ${t.expenseLabel}: ${pt.expense}`}</title>
                      </rect>
                    )}
                    {showTick && (
                      <text
                        x={barAreaX + barW}
                        y="204"
                        textAnchor="middle"
                        fontSize="10"
                        fill="currentColor"
                        opacity={isSelected ? 0.95 : 0.55}
                        fontWeight={isSelected ? '700' : '400'}
                      >
                        {formatDigits(pt.day, lang)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <section className={`rounded-[28px] p-5 border backdrop-blur-2xl shadow-sm ${insightTone}`}>
            <div className="flex items-center gap-2 text-xs font-extrabold mb-2">
              <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.smartInsightTitle}</span>
            </div>
            <p className="text-sm font-semibold leading-relaxed">{insightText}</p>
          </section>

          <section className="jib-surface rounded-[28px] p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{t.peakSpendingDay}</span>
              <TrendingDown className="w-4 h-4 text-rose-500" aria-hidden="true" />
            </div>
            {report.peakDay ? (
              <div className="mt-3">
                <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  {formatMoney(report.peakDay.expense, currency, lang)}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {formatDisplayDate(report.peakDay.date, lang, { weekday: true })}
                </div>
              </div>
            ) : (
              <div className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                {t.noDataPeriod}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Category Distribution Donut + Breakdown Bars */}
      <section className="jib-surface rounded-[28px] p-5 sm:p-6">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white mb-5">
          {t.categoryBreakdownTitle}
        </h2>

        {report.categories.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
            {t.noDataPeriod}
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Donut SVG */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-48 h-48 -rotate-90" viewBox="0 0 156 156" aria-hidden="true">
                  <circle
                    cx="78"
                    cy="78"
                    r="58"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="16"
                    className="text-slate-100 dark:text-white/[0.06]"
                  />
                  {donutSegments.map((seg) => {
                    const isFocused = !activeCatId || activeCatId === seg.row.categoryId;
                    return (
                      <circle
                        key={seg.row.categoryId}
                        cx="78"
                        cy="78"
                        r={seg.radius}
                        fill="none"
                        stroke={seg.cat.color}
                        strokeWidth={activeCatId === seg.row.categoryId ? 19 : 16}
                        strokeDasharray={`${seg.strokeLength} ${seg.circumference}`}
                        strokeDashoffset={seg.offset}
                        opacity={isFocused ? 1 : 0.35}
                        className="cursor-pointer transition-all duration-200"
                        onClick={() =>
                          setActiveCatId((cur) =>
                            cur === seg.row.categoryId ? null : seg.row.categoryId,
                          )
                        }
                      />
                    );
                  })}
                </svg>

                <div className="absolute inset-8 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {activeDonutCat
                      ? lang === 'fa'
                        ? getCategoryById(activeDonutCat.categoryId).labelFa
                        : getCategoryById(activeDonutCat.categoryId).labelEn
                      : t.totalExpenseLabel}
                  </span>
                  <span className="mt-0.5 text-sm sm:text-base font-black text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(
                      activeDonutCat ? activeDonutCat.spent : report.expense,
                      currency,
                      lang,
                      { compact: true },
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Breakdown List */}
            <div className="lg:col-span-7 space-y-4">
              {report.categories.map((row) => {
                const cat = getCategoryById(row.categoryId);
                const overBudget = row.budgetPct !== null && row.budgetPct > 100;
                const isSelected = activeCatId === row.categoryId;
                return (
                  <button
                    key={row.categoryId}
                    type="button"
                    onClick={() =>
                      setActiveCatId((cur) => (cur === row.categoryId ? null : row.categoryId))
                    }
                    className={`w-full text-start space-y-1.5 rounded-xl p-2 -mx-2 jib-transition cursor-pointer ${
                      isSelected ? 'bg-slate-100/80 dark:bg-white/[0.05]' : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                        >
                          <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {lang === 'fa' ? cat.labelFa : cat.labelEn}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatDigits(row.sharePct, lang)}%
                        </span>
                      </div>

                      <div className="text-end shrink-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {formatMoney(row.spent, currency, lang, { showUnit: false })}
                        </span>
                        {row.budgetLimit !== null && (
                          <span
                            className={`text-xs ms-1.5 tabular-nums ${
                              overBudget
                                ? 'text-rose-600 dark:text-rose-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            / {formatMoney(row.budgetLimit, currency, lang, { showUnit: false })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, row.budgetPct ?? row.sharePct)}%`,
                          backgroundColor: overBudget ? '#f43f5e' : cat.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
