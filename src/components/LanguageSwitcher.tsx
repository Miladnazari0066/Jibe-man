import React from 'react';
import { Language } from '../types/finance';

interface Props {
  lang: Language;
  onChange: (lang: Language) => void;
  ariaLabel: string;
}

export const LanguageSwitcher: React.FC<Props> = ({ lang, onChange, ariaLabel }) => {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center p-0.5 rounded-full jib-subtile backdrop-blur-md shrink-0"
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={lang === 'en'}
        className={`px-3 py-1 rounded-full text-xs font-extrabold jib-transition whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'en'
            ? 'bg-white/95 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/20'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('fa')}
        aria-pressed={lang === 'fa'}
        className={`px-3 py-1 rounded-full text-xs font-extrabold jib-transition whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'fa'
            ? 'bg-white/95 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/20'
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        فا
      </button>
    </div>
  );
};
