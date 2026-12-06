import React, { useState } from 'react';
import { Download, ExternalLink, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, installing, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { t, tf } = useLanguage();

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#F2F2F7] px-4 py-3 text-sm text-[#1D1D1F]">
          <span className="font-medium">{t('pwaInstalledDevice')}</span>
          <span className="text-xs text-[#6E6E73]">{t('pwaStandaloneMode')}</span>
        </div>
      );
    }
    return null;
  }

  // Native one-click browser install prompt (Chromium / Android / Desktop)
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        disabled={installing}
        className={
          variant === 'card'
            ? 'inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-xl bg-[#1D1D1F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333336] active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-60 cursor-pointer'
            : 'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[#1D1D1F] px-4 py-2 text-xs font-medium text-white hover:bg-[#333336] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        {t('installApp')}
      </button>
    );
  }

  // iOS Safari (WebKit does not support beforeinstallprompt)
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'card'
              ? 'inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-xl bg-[#1D1D1F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#333336] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer'
              : 'inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-black/10 bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Smartphone className="w-4 h-4" />
          {t('addToIphone')}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
          >
            <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl border border-black/5">
              <div className="flex items-center justify-between">
                <h3 id="install-guide-title" className="text-lg font-semibold text-[#1D1D1F]">
                  {tf('pwaInstallTitle', { brand: t('brandName') })}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm text-[#424245] leading-relaxed">
                <p>{tf('pwaIosDesc', { brand: t('brandName') })}</p>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    {t('pwaIosStep1Prefix')}{' '}
                    <Share className="inline w-4 h-4 mx-0.5 text-[#1D1D1F]" />{' '}
                    <strong>{t('pwaIosStep1Bold')}</strong> {t('pwaIosStep1Suffix')}
                  </li>
                  <li>
                    {t('pwaIosStep2Prefix')} <strong>{t('pwaIosStep2Bold')}</strong>.
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-[#F2F2F7] text-sm font-medium text-[#1D1D1F] hover:bg-[#E5E5EA] transition-colors cursor-pointer"
              >
                {t('doneBtn')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // In card view when native prompt isn't available (e.g. embedded preview iframe or already installed)
  if (variant === 'card') {
    if (isInIframe && typeof window !== 'undefined') {
      return (
        <a
          href={window.location.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-all whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4" />
          {t('pwaOpenNewTab')}
        </a>
      );
    }

    return (
      <div className="rounded-2xl bg-[#F2F2F7] px-4 py-3 text-xs text-[#6E6E73] text-center">
        {t('pwaAlreadyInstalledHint')}
      </div>
    );
  }

  // Compact header button hides automatically until native one-click install is available
  return null;
};
