import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Translations } from '../i18n/translations';

export const OfflineIndicator: React.FC<{ t: Translations }> = ({ t }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 start-4 z-50 flex items-center gap-2 rounded-full jib-glass-dock border border-amber-500/35 bg-amber-500/85 dark:bg-amber-500/75 px-4 py-2 text-xs font-bold text-white"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};
