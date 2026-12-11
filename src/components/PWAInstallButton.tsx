import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Translations } from '../i18n/translations';

export const PWAInstallButton: React.FC<{ t: Translations }> = ({ t }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 rounded-full jib-liquid-cta px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-full jib-surface px-3.5 py-2 text-xs font-bold text-slate-900 dark:text-slate-100 hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer jib-transition"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.installIOSBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 dark:bg-black/60 backdrop-blur-md p-4"
          >
            <div className="w-full max-w-sm rounded-[30px] jib-glass-sheet p-6">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50">
                {t.iosInstallTitle}
              </h3>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <span className="block">{t.iosInstallStep1}</span>
                <span className="block">{t.iosInstallStep2}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-11 rounded-full jib-liquid-cta text-sm font-bold cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
