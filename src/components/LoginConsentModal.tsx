import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LoginConsentModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmGoogleSignIn: () => void;
  onReadFullTerms: () => void;
}

export const LoginConsentModal: React.FC<LoginConsentModalProps> = ({
  open,
  onClose,
  onConfirmGoogleSignIn,
  onReadFullTerms,
}) => {
  const [agreed, setAgreed] = useState(false);
  const { t, tf } = useLanguage();

  useEffect(() => {
    if (open) {
      setAgreed(false);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-consent-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/[0.06] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="login-consent-title"
              className="font-display text-lg font-semibold text-[#1D1D1F] tracking-tight"
            >
              {t('beforeSignInTitle')}
            </h2>
            <p className="mt-1 text-xs text-[#6E6E73]">
              {t('beforeSignInSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in dialog"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ul className="space-y-2.5 text-sm text-[#424245] leading-relaxed border-y border-black/[0.06] py-4">
          <li>• {t('consentBulletAge')}</li>
          <li>• {tf('consentBullet1', { brand: t('brandName') })}</li>
          <li>• {t('consentBullet2')}</li>
          <li>• {t('consentBullet3')}</li>
        </ul>

        <label className="flex items-start gap-3 cursor-pointer select-none min-h-[44px]">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-[#C81E4A] rounded shrink-0 cursor-pointer"
          />
          <span className="text-xs text-[#1D1D1F] leading-relaxed">
            {t('consentAgreePrefix')}{' '}
            <button
              type="button"
              onClick={onReadFullTerms}
              className="underline font-medium text-[#C81E4A] cursor-pointer"
            >
              {t('termsTitle')}
            </button>{' '}
            {t('consentAgreeSuffix')}
          </span>
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 rounded-xl border border-black/10 text-xs font-medium text-[#424245] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
          >
            {t('consentCancel')}
          </button>
          <button
            type="button"
            disabled={!agreed}
            onClick={onConfirmGoogleSignIn}
            className="min-h-[48px] flex-1 rounded-xl bg-[#C81E4A] px-5 py-3 text-sm font-medium text-white hover:bg-[#AE1940] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t('continueWithGoogle')}
          </button>
        </div>
      </div>
    </div>
  );
};
