import React from 'react';
import { Bell, BellOff, BellRing, CheckCircle2, Pause, Play, Share } from 'lucide-react';
import type { AlertPermissionState } from '../hooks/useConnectionNotifications';
import { useLanguage } from '../i18n/LanguageContext';

export interface ConnectionAlertsStateProps {
  permission: AlertPermissionState;
  requesting: boolean;
  alertsMuted: boolean;
  promptDismissed: boolean;
  isStandalonePWA: boolean;
  isIOS: boolean;
  onEnable: () => Promise<boolean>;
  onToggleMute: () => void;
  onDismiss?: () => void;
}

interface ConnectionAlertsCardProps extends ConnectionAlertsStateProps {
  variant?: 'banner' | 'post-save';
}

export const ConnectionAlertsCard: React.FC<ConnectionAlertsCardProps> = ({
  variant = 'banner',
  permission,
  requesting,
  alertsMuted,
  promptDismissed,
  isStandalonePWA,
  isIOS,
  onEnable,
  onToggleMute,
  onDismiss,
}) => {
  const { t, tf } = useLanguage();

  // iOS Safari only unlocks Web Push / app badges when installed to Home Screen
  if (isIOS && !isStandalonePWA) {
    if (variant === 'post-save' && promptDismissed) {
      return null;
    }

    return (
      <div className="rounded-2xl bg-white border border-black/[0.06] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F2F2F7] text-[#C81E4A] flex items-center justify-center shrink-0">
            <Share className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#1D1D1F]">{t('notifIosTitle')}</p>
            <p className="text-xs text-[#6E6E73] leading-relaxed">
              {tf('notifIosDesc', { brand: t('brandName') })}
            </p>
          </div>
        </div>
        {variant === 'post-save' && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] px-3 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors whitespace-nowrap self-end sm:self-center cursor-pointer"
          >
            {t('notifLaterBtn')}
          </button>
        )}
      </div>
    );
  }

  if (permission === 'unsupported') {
    if (variant === 'post-save') return null;
    return (
      <div className="rounded-2xl bg-[#F2F2F7] px-4 py-3 flex items-center gap-3 text-xs text-[#6E6E73]">
        <Bell className="w-4 h-4 shrink-0 text-[#6E6E73]" />
        <span>{t('notifUnsupportedDesc')}</span>
      </div>
    );
  }

  if (permission === 'denied') {
    if (variant === 'post-save') return null;
    return (
      <div className="rounded-2xl bg-[#FFF8F6] border border-[#C81E4A]/20 px-4 py-3.5 sm:px-5 flex items-start gap-3">
        <BellOff className="w-4 h-4 text-[#C81E4A] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#1D1D1F]">{t('notifBlockedTitle')}</p>
          <p className="text-xs text-[#424245] leading-relaxed">
            {tf('notifBlockedDesc', { brand: t('brandName') })}
          </p>
        </div>
      </div>
    );
  }

  if (permission === 'granted') {
    if (variant === 'post-save' && !alertsMuted) {
      return (
        <div className="rounded-2xl bg-[#F0FDF4] border border-[#15803D]/20 px-4 py-3 flex items-center gap-2.5 text-xs font-medium text-[#15803D]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t('notifActiveBadge')}</span>
        </div>
      );
    }

    return (
      <div className="rounded-2xl bg-white border border-black/[0.06] px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              alertsMuted ? 'bg-[#F2F2F7] text-[#6E6E73]' : 'bg-[#F0FDF4] text-[#15803D]'
            }`}
          >
            {alertsMuted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#1D1D1F]">
              {alertsMuted ? t('notifPausedBadge') : t('notifActiveBadge')}
            </p>
            <p className="text-xs text-[#6E6E73] leading-relaxed">
              {alertsMuted ? t('notifPausedDesc') : t('notifActiveDesc')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-black/10 bg-[#FBFBFD] text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
        >
          {alertsMuted ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          {alertsMuted ? t('notifResumeBtn') : t('notifPauseBtn')}
        </button>
      </div>
    );
  }

  // permission === 'default'
  if (variant === 'post-save' && promptDismissed) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-white border border-black/[0.06] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#C81E4A]/10 text-[#C81E4A] flex items-center justify-center shrink-0">
          <BellRing className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#1D1D1F]">{t('notifCardTitle')}</p>
          <p className="text-xs text-[#6E6E73] leading-relaxed">{t('notifCardDescDefault')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        {variant === 'post-save' && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] px-3 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('notifLaterBtn')}
          </button>
        )}
        <button
          type="button"
          disabled={requesting}
          onClick={() => {
            void onEnable();
          }}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-60 cursor-pointer"
        >
          <BellRing className="w-3.5 h-3.5" />
          {requesting ? t('notifEnablingBtn') : t('notifEnableBtn')}
        </button>
      </div>
    </div>
  );
};
