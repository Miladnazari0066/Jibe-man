import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Cloud,
  Gauge,
  Landmark,
  Moon,
  ShieldCheck,
  Sun,
  Wallet,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language, ThemeMode } from '../types/finance';
import { formatDigits, toLatinDigits } from '../utils/finance';
import { LanguageSwitcher } from './LanguageSwitcher';

interface Props {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  onChangeLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onDemoLogin: () => void;
  onGoogleLogin: () => Promise<void>;
  googleBusy: boolean;
  authError: string;
}

export const AuthScreen: React.FC<Props> = ({
  t,
  lang,
  theme,
  onChangeLang,
  onToggleTheme,
  onDemoLogin,
  onGoogleLogin,
  googleBusy,
  authError,
}) => {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = toLatinDigits(code).replace(/\D+/g, '');
    if (normalized === '12345678') {
      setCodeError('');
      onDemoLogin();
      return;
    }
    setCodeError(t.invalidCodeError);
  };

  const ArrowIcon = lang === 'fa' ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen relative flex flex-col overflow-hidden">
      {/* Fixed iOS 27.2 Atmospheric Refractive Backdrop */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 jib-liquid-backdrop" />

      {/* Floating Glass Utility Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-4 relative z-10">
        <div className="h-12 px-4 rounded-2xl jib-glass-dock flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[11px] jib-liquid-cta text-white flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
              {t.appName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher
              lang={lang}
              onChange={onChangeLang}
              ariaLabel={t.langSwitchLabel}
            />
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              className="w-8 h-8 rounded-full flex items-center justify-center jib-subtile text-slate-800 dark:text-white hover:bg-white/80 dark:hover:bg-white/15 jib-transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-column asymmetric executive showcase */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        {/* Left/Start: Product Presentation & Live Snapshot Preview */}
        <section className="hidden lg:block lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
              <span className="w-5 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              <span>{t.authHeroBadge}</span>
            </div>
            <h1 className="text-3xl xl:text-4xl font-black text-slate-900 dark:text-white leading-[1.25] tracking-tight">
              {t.authHeroTitle}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t.authHeroDesc}
            </p>
          </div>

          {/* Liquid Glass Preview Card */}
          <div className="jib-hero-surface rounded-[30px] p-6 space-y-5 max-w-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.totalAccountsHeading}
                </div>
                <div className="mt-1 text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                  {lang === 'fa' ? '۴۶,۰۰۰,۰۰۰ تومان' : '46,000,000 Toman'}
                </div>
              </div>
              <svg
                viewBox="0 0 120 40"
                className="w-28 h-10 text-emerald-500 shrink-0"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="authSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M2,32 L22,26 L42,29 L62,17 L82,21 L102,9 L118,6 L118,38 L2,38 Z"
                  fill="url(#authSpark)"
                />
                <path
                  d="M2,32 L22,26 L42,29 L62,17 L82,21 L102,9 L118,6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="pt-4 border-t jib-divider grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.dailyShareLabel}
                </div>
                <div className="mt-0.5 text-sm font-black tabular-nums text-slate-900 dark:text-white">
                  {lang === 'fa' ? '۳/۳ میلیون' : '3.3M'}
                </div>
              </div>
              <div className="border-s jib-divider ps-4">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.assetsPlusAccountsLabel}
                </div>
                <div className="mt-0.5 text-sm font-black tabular-nums text-indigo-600 dark:text-indigo-300">
                  {lang === 'fa' ? '۹۸ میلیون' : '98M'}
                </div>
              </div>
              <div className="border-s jib-divider ps-4">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.savingsRateLabel}
                </div>
                <div className="mt-0.5 text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  +{formatDigits(34, lang)}%
                </div>
              </div>
            </div>
          </div>

          {/* 3 Clean Value Rows */}
          <div className="grid grid-cols-3 gap-5 max-w-xl">
            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                <Gauge className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                {t.authStatSafeTitle}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.authStatSafeDesc}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Landmark className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                {t.authStatNetTitle}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.authStatNetDesc}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Cloud className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                {t.authStatSyncTitle}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.authStatSyncDesc}
              </p>
            </div>
          </div>
        </section>

        {/* Right/End: Liquid Glass Authentication Panel */}
        <section className="lg:col-span-5 w-full max-w-md mx-auto">
          <div className="jib-surface rounded-[30px] p-6 sm:p-8">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-start">
              <div className="lg:hidden w-12 h-12 rounded-[18px] jib-liquid-cta text-white flex items-center justify-center mb-4">
                <Wallet className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.welcomeTitle}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.welcomeSubtitle}
              </p>
            </div>

            <form onSubmit={handleCodeSubmit} className="mt-6 space-y-3" noValidate>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="bot-code-input"
                  className="text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  {t.codeLabel}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCode('12345678');
                    setCodeError('');
                  }}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {t.demoCodeHint}
                </button>
              </div>

              <div className="relative flex items-center">
                <ShieldCheck
                  className="w-4 h-4 text-[#007AFF] dark:text-[#409CFF] absolute start-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="bot-code-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  dir="ltr"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (codeError) setCodeError('');
                  }}
                  placeholder={t.codePlaceholder}
                  className="w-full h-12 rounded-2xl jib-subtile ps-10 pe-4 text-center font-mono-num text-base font-bold tracking-[0.2em] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF] jib-transition"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl jib-liquid-cta active:scale-[0.98] text-white font-extrabold text-sm jib-transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.signInCodeBtn}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>

              {(codeError || authError) && (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 text-center pt-1"
                >
                  {codeError || authError}
                </p>
              )}
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-900/10 dark:bg-white/12" />
              <span>{t.orDivider}</span>
              <span className="h-px flex-1 bg-slate-900/10 dark:bg-white/12" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onDemoLogin}
                className="w-full h-11 rounded-2xl jib-subtile bg-slate-900/[0.86] dark:bg-white/[0.13] hover:bg-slate-900 dark:hover:bg-white/[0.20] text-white font-extrabold text-sm jib-transition cursor-pointer"
              >
                {t.enterDemo}
              </button>

              <button
                type="button"
                onClick={() => void onGoogleLogin()}
                disabled={googleBusy}
                className="w-full h-11 rounded-2xl jib-subtile hover:bg-white/80 dark:hover:bg-white/[0.11] text-slate-800 dark:text-white font-bold text-sm jib-transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>{googleBusy ? t.signingIn : t.signInGoogle}</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
