import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { EyeOff, Flag, ShieldAlert, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { MarriageProfile, ModerationReason } from '../types';

export interface SafetyReportTarget {
  uid: string;
  fullName: string;
  isMember: boolean;
}

interface SafetyReportModalProps {
  target: SafetyReportTarget | null;
  user: User | null;
  myProfile: MarriageProfile | null;
  onClose: () => void;
  onSignIn: () => void;
  onGoToBiodata: () => void;
  onBlockOnly: (targetId: string, targetName: string) => Promise<void>;
  onSubmitReport: (
    targetId: string,
    targetName: string,
    reason: ModerationReason,
    alsoBlock: boolean
  ) => Promise<void>;
}

const REASON_OPTIONS = [
  {
    value: 'inappropriate_photo' as ModerationReason,
    labelKey: 'safetyReasonPhotoLabel' as const,
    detailKey: 'safetyReasonPhotoDetail' as const,
  },
  {
    value: 'abusive_text' as ModerationReason,
    labelKey: 'safetyReasonAbuseLabel' as const,
    detailKey: 'safetyReasonAbuseDetail' as const,
  },
  {
    value: 'scam_or_money' as ModerationReason,
    labelKey: 'safetyReasonScamLabel' as const,
    detailKey: 'safetyReasonScamDetail' as const,
  },
  {
    value: 'fake_profile' as ModerationReason,
    labelKey: 'safetyReasonFakeLabel' as const,
    detailKey: 'safetyReasonFakeDetail' as const,
  },
  {
    value: 'harassment' as ModerationReason,
    labelKey: 'safetyReasonHarassLabel' as const,
    detailKey: 'safetyReasonHarassDetail' as const,
  },
];

function getProfileAgeMinutes(profile: MarriageProfile | null): number {
  if (!profile?.createdAt) return 0;
  const created = profile.createdAt as { toMillis?: () => number; seconds?: number };
  const ms =
    typeof created.toMillis === 'function'
      ? created.toMillis()
      : typeof created.seconds === 'number'
      ? created.seconds * 1000
      : 0;
  if (!ms) return 0;
  return (Date.now() - ms) / 60000;
}

export const SafetyReportModal: React.FC<SafetyReportModalProps> = ({
  target,
  user,
  myProfile,
  onClose,
  onSignIn,
  onGoToBiodata,
  onBlockOnly,
  onSubmitReport,
}) => {
  const [reason, setReason] = useState<ModerationReason>('inappropriate_photo');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [doneNotice, setDoneNotice] = useState('');
  const { t, tf } = useLanguage();

  useEffect(() => {
    if (target) {
      setReason('inappropriate_photo');
      setAlsoBlock(true);
      setBusy(false);
      setErrorText('');
      setDoneNotice('');
    }
  }, [target]);

  if (!target) return null;

  const profileAgeMins = getProfileAgeMinutes(myProfile);
  const hasPublishedProfile = Boolean(myProfile?.isPublished);
  const isReporterMature = hasPublishedProfile && profileAgeMins >= 5;
  const remainingMins = Math.max(1, Math.ceil(5 - profileAgeMins));

  const handleBlockOnly = async () => {
    if (!user) {
      onSignIn();
      return;
    }
    setErrorText('');
    setBusy(true);
    try {
      await onBlockOnly(target.uid, target.fullName);
      setDoneNotice(tf('safetyHiddenDone', { name: target.fullName }));
      setTimeout(() => onClose(), 900);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errUnableHide'));
    } finally {
      setBusy(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!target.isMember) {
      setErrorText(t('safetySampleNoReport'));
      return;
    }
    if (!hasPublishedProfile) {
      setErrorText(t('safetyPublishFirst'));
      return;
    }
    if (!isReporterMature) {
      setErrorText(tf('safetyCooldownWait', { mins: remainingMins }));
      return;
    }

    setErrorText('');
    setBusy(true);
    try {
      await onSubmitReport(target.uid, target.fullName, reason, alsoBlock);
      setDoneNotice(
        alsoBlock
          ? tf('safetyReportDoneHidden', { name: target.fullName })
          : tf('safetyReportDoneThanks', { brand: t('brandName') })
      );
      setTimeout(() => onClose(), 1100);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('safetyUnableSubmit'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-report-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/[0.06] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#F2F2F7] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4 text-[#C81E4A]" />
            </div>
            <div>
              <h2
                id="safety-report-title"
                className="font-display text-lg font-semibold text-[#1D1D1F] tracking-tight"
              >
                {t('safetyModalTitle')}
              </h2>
              <p className="text-xs text-[#6E6E73] truncate max-w-[240px]">
                {tf('safetyForName', { name: target.fullName })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('dismissBtn')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="rounded-2xl bg-[#FBFBFD] border border-black/[0.06] p-4 space-y-3">
            <p className="text-xs text-[#424245] leading-relaxed">
              {t('safetySignInPrompt')}
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[44px] w-full rounded-xl bg-[#C81E4A] text-white text-xs font-medium hover:bg-[#AE1940] transition-colors cursor-pointer"
            >
              {t('signInGoogle')}
            </button>
          </div>
        ) : doneNotice ? (
          <div className="rounded-2xl bg-[#F0FDF4] border border-[#15803D]/20 p-4 text-xs text-[#166534] leading-relaxed">
            {doneNotice}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Instant personal hide */}
            <div className="rounded-2xl bg-[#FBFBFD] border border-black/[0.06] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#1D1D1F]">
                {t('safetyHideTitle')}
              </p>
              <p className="text-xs text-[#6E6E73] leading-relaxed">
                {tf('safetyHideDesc', { name: target.fullName })}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleBlockOnly}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-white text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <EyeOff className="w-4 h-4 text-[#6E6E73]" />
                {tf('safetyHideBtn', { name: target.fullName })}
              </button>
            </div>

            {target.isMember && (
              <form onSubmit={handleReportSubmit} className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1D1D1F]">
                    {t('safetyOrFlag')}
                  </span>
                  <span className="text-[11px] text-[#6E6E73]">{t('safetyAnonymous')}</span>
                </div>

                <div className="space-y-2">
                  {REASON_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition-colors ${
                        reason === opt.value
                          ? 'border-[#C81E4A]/40 bg-[#C81E4A]/[0.04]'
                          : 'border-black/[0.08] bg-white hover:bg-[#FBFBFD]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="moderation-reason"
                        value={opt.value}
                        checked={reason === opt.value}
                        onChange={() => setReason(opt.value)}
                        className="mt-0.5 accent-[#C81E4A]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1D1D1F]">{t(opt.labelKey)}</p>
                        <p className="text-[11px] text-[#6E6E73]">{t(opt.detailKey)}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 min-h-[40px] text-xs text-[#424245] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={alsoBlock}
                    onChange={(e) => setAlsoBlock(e.target.checked)}
                    className="w-4 h-4 accent-[#C81E4A] rounded"
                  />
                  <span>{t('safetyAlsoHide')}</span>
                </label>

                {!hasPublishedProfile && (
                  <div className="rounded-xl bg-[#F2F2F7] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] text-[#424245]">
                    <span>{t('safetyUnlockPrompt')}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToBiodata();
                      }}
                      className="font-semibold text-[#C81E4A] underline shrink-0 cursor-pointer"
                    >
                      {t('myBiodataBtn')}
                    </button>
                  </div>
                )}

                {errorText && (
                  <p className="text-xs font-medium text-[#C81E4A]">{errorText}</p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D1D1F] px-5 py-3 text-xs font-medium text-white hover:bg-[#333336] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  {busy ? t('safetySubmitting') : t('safetySubmitBtn')}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
