import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bookmark, Check, Copy, Eye, EyeOff, Flag, MessageCircle, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { screenIntroMessage } from '../lib/contentSafety';
import { sanitizePhotoUrl, sanitizePlainText } from '../lib/security';
import {
  buildBiodataShareText,
  buildDirectWhatsappUrl,
  buildIntroMessage,
  buildShareWhatsappUrl,
} from '../lib/whatsapp';
import type { InterestRecord, MarriageProfile, ModerationReason } from '../types';
import { CompatibilitySnapshot } from './CompatibilitySnapshot';
import type { SafetyReportTarget } from './SafetyReportModal';

interface ProfileDetailSheetProps {
  profile: MarriageProfile | null;
  user: User | null;
  myProfile: MarriageProfile | null;
  myWhatsapp: string;
  interest?: InterestRecord;
  isShortlisted: boolean;
  flagTier?: 0 | 1 | 2;
  canModerate?: boolean;
  onClose: () => void;
  onToggleShortlist: (profile: MarriageProfile) => void;
  onSendInterest: (profile: MarriageProfile, introMessage: string) => Promise<void>;
  onAcceptInterest: (interest: InterestRecord) => Promise<void>;
  onLogCommunityIntro: (profile: MarriageProfile, introMessage: string) => Promise<void>;
  onSignIn: () => void;
  onGoToBiodata: () => void;
  onOpenReport: (target: SafetyReportTarget) => void;
  onBlockUser: (targetId: string, targetName: string) => Promise<void>;
  onDeveloperKillSwitch?: (
    profile: MarriageProfile,
    reason: ModerationReason,
    note: string
  ) => Promise<void>;
}

export const ProfileDetailSheet: React.FC<ProfileDetailSheetProps> = ({
  profile,
  user,
  myProfile,
  myWhatsapp,
  interest,
  isShortlisted,
  flagTier = 0,
  canModerate = false,
  onClose,
  onToggleShortlist,
  onSendInterest,
  onAcceptInterest,
  onLogCommunityIntro,
  onSignIn,
  onGoToBiodata,
  onOpenReport,
  onBlockUser,
  onDeveloperKillSwitch,
}) => {
  const [introMessage, setIntroMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [imgError, setImgError] = useState(false);
  const [veilDismissed, setVeilDismissed] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [showKillPanel, setShowKillPanel] = useState(false);
  const [killReason, setKillReason] = useState<ModerationReason>('inappropriate_photo');
  const [killNote, setKillNote] = useState('');
  const [killing, setKilling] = useState(false);
  const [killError, setKillError] = useState('');
  const [botTrap, setBotTrap] = useState('');
  const { t, tf, localizeOption } = useLanguage();
  const brandName = t('brandName');

  useEffect(() => {
    if (profile) {
      setIntroMessage(buildIntroMessage(profile, myProfile, brandName));
      setErrorText('');
      setImgError(false);
      setVeilDismissed(false);
      setBlocking(false);
      setShowKillPanel(false);
      setKillReason('inappropriate_photo');
      setKillNote('');
      setKilling(false);
      setKillError('');
      setCopied(false);
      setBotTrap('');
    }
  }, [profile, myProfile, brandName]);

  if (!profile) return null;

  const isOwnProfile = !!user && profile.uid === user.uid;
  const isMemberProfile = profile.source !== 'community';
  const isAccepted = interest?.status === 'accepted';
  const isPending = interest?.status === 'pending';
  const isIncomingPending = isPending && !!user && interest?.toUid === user.uid;

  const partnerWhatsapp =
    interest && user
      ? interest.fromUid === user.uid
        ? interest.toWhatsapp
        : interest.fromWhatsapp
      : '';

  const initials = (profile.fullName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleCopyIntro = async () => {
    try {
      await navigator.clipboard.writeText(introMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleMemberInterestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    if (botTrap.trim() !== '') {
      return;
    }
    if (!user) {
      onSignIn();
      return;
    }
    if (!myProfile || !myWhatsapp) {
      setErrorText(t('errAddWhatsappFirst'));
      return;
    }
    const cleanIntro = sanitizePlainText(introMessage, 300);
    if (cleanIntro.length < 4) {
      setErrorText(t('errBriefIntro'));
      return;
    }
    const screen = screenIntroMessage(cleanIntro);
    if (!screen.ok) {
      setErrorText(screen.reason || t('errReviseIntro'));
      return;
    }
    setSubmitting(true);
    try {
      await onSendInterest(profile, cleanIntro);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errUnableSendRequest'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommunityWhatsappClick = () => {
    if (user && introMessage.trim().length >= 4) {
      void onLogCommunityIntro(profile, introMessage.trim());
    }
  };

  const handleAccept = async () => {
    if (!interest) return;
    setErrorText('');
    if (!myWhatsapp) {
      setErrorText(t('errAddWhatsappAccept'));
      return;
    }
    setSubmitting(true);
    try {
      await onAcceptInterest(interest);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errUnableAccept'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/[0.06]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-black/15" />
        </div>

        <div className="p-6 space-y-6">
          {!isMemberProfile && (
            <div className="rounded-2xl bg-gradient-to-r from-[#FDF2F5] via-[#FAF6F8] to-[#F5F5F7] border border-[#C81E4A]/15 px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
                <span className="w-2 h-2 rounded-full bg-[#C81E4A] shrink-0" aria-hidden="true" />
                {t('sampleProfile')}
              </span>
              <span className="text-xs text-[#6E6E73] text-right">
                {t('demoBiodataDetail')}
              </span>
            </div>
          )}

          {/* Header Row */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-20 h-24 rounded-2xl overflow-hidden bg-[#F2F2F7] shrink-0 relative">
                {sanitizePhotoUrl(profile.photoUrl || profile.photoUrl2 || '') && !imgError ? (
                  <img
                    src={sanitizePhotoUrl(profile.photoUrl || profile.photoUrl2 || '')}
                    alt={profile.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className={`w-full h-full object-cover object-top ${
                      flagTier === 1 && !veilDismissed ? 'blur-lg scale-110' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#F5EEF1] text-[#C81E4A] font-display text-xl font-semibold">
                    {initials || 'S'}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2
                    id="profile-sheet-title"
                    className="font-display text-xl font-semibold text-[#1D1D1F] tracking-tight truncate"
                  >
                    {profile.fullName}
                  </h2>
                  {isMemberProfile && profile.isVerified && (
                    <ShieldCheck className="w-4 h-4 text-[#C81E4A] shrink-0" />
                  )}
                  {!isMemberProfile && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F2F2F7] px-2 py-0.5 text-[11px] font-medium text-[#424245] shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C81E4A]" aria-hidden="true" />
                      {t('sampleProfile')}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-[#424245] tabular-nums">
                  {profile.age} {t('yrsLabel')} <span aria-hidden="true">·</span> {profile.height}{' '}
                  <span aria-hidden="true">·</span> {profile.city}
                </p>
                <p className="mt-0.5 text-xs text-[#6E6E73]">
                  {localizeOption(profile.maritalStatus)} <span aria-hidden="true">·</span>{' '}
                  {tf('managedByPrefix', { who: localizeOption(profile.managedBy) })}{' '}
                  <span aria-hidden="true">·</span> {localizeOption(profile.intent)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t('dismissBtn')}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {flagTier === 1 && !veilDismissed && sanitizePhotoUrl(profile.photoUrl || profile.photoUrl2 || '') && (
            <div className="rounded-2xl bg-[#F2F2F7] px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#424245]">
              <span>{t('photoVeiledMsg')}</span>
              <button
                type="button"
                onClick={() => setVeilDismissed(true)}
                className="inline-flex items-center gap-1 font-medium text-[#1D1D1F] underline shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {t('viewPhotoBtn')}
              </button>
            </div>
          )}

          {sanitizePhotoUrl(profile.photoUrl || '') && sanitizePhotoUrl(profile.photoUrl2 || '') && (
            <div className="grid grid-cols-2 gap-3">
              {[sanitizePhotoUrl(profile.photoUrl || ''), sanitizePhotoUrl(profile.photoUrl2 || '')].map((src, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#F2F2F7] border border-black/[0.06]"
                >
                  <img
                    src={src}
                    alt={`${profile.fullName} photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top ${
                      flagTier === 1 && !veilDismissed ? 'blur-lg scale-110' : ''
                    }`}
                  />
                </div>
              ))}
            </div>
          )}

          <CompatibilitySnapshot
            viewerProfile={myProfile}
            partnerProfile={profile}
            isOwnProfile={isOwnProfile}
            onGoToBiodata={onGoToBiodata}
            onCloseModal={onClose}
          />

          {/* Complete Biodata Grid */}
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 py-4 border-y border-black/[0.06] text-sm">
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldProfileManaged')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {localizeOption(profile.gender)} · {localizeOption(profile.managedBy)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldAgeHeight')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F] tabular-nums">
                {profile.age} {t('yrsLabel')} · {profile.height}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldMaritalStatus')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {localizeOption(profile.maritalStatus)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldTimeline')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {localizeOption(profile.intent)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldReligionTongue')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {localizeOption(profile.religion)} · {localizeOption(profile.motherTongue)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldCommunity')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {profile.community || t('notSpecified')}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldCity')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">{profile.city}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldHometown')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {profile.hometown || profile.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldProfession')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">{profile.profession}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldIncome')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F] tabular-nums">
                {localizeOption(profile.annualIncome || 'Prefer not to say')}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldEducation')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">{profile.education}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6E73]">{t('fieldDiet')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">{localizeOption(profile.diet)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-[#6E6E73]">{t('fieldTrust')}</dt>
              <dd className="mt-0.5 font-medium text-[#1D1D1F]">
                {!isMemberProfile ? (
                  t('demoBiodataDetail')
                ) : (
                  <>
                    {profile.isVerified ? t('verifiedGoogleId') : t('memberProfileLabel')} ·{' '}
                    {profile.whatsappEnabled ? t('whatsappConnectEnabledDesc') : t('inAppRequestLabel')}
                  </>
                )}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-xs font-medium text-[#6E6E73]">{t('aboutValues')}</h3>
            <p className="mt-1.5 text-sm text-[#1D1D1F] leading-relaxed">
              {profile.bio || t('noBioYet')}
            </p>
          </div>

          {/* WhatsApp Connect Section */}
          {isOwnProfile ? (
            <div className="rounded-2xl bg-[#F2F2F7] p-4 space-y-3">
              <p className="text-sm text-[#1D1D1F]">
                {t('ownProfilePreviewNote')}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToBiodata();
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors cursor-pointer"
                >
                  {t('editMyBiodata')}
                </button>
                <a
                  href={buildShareWhatsappUrl(buildBiodataShareText(profile, brandName))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-medium hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t('shareOnWhatsapp')}
                </a>
              </div>
            </div>
          ) : isMemberProfile ? (
            <div className="space-y-4">
              {isAccepted && partnerWhatsapp ? (
                <div className="rounded-2xl bg-[#F0FDF4] border border-[#15803D]/20 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#166534]">
                      {t('mutualMatchUnlocked')}
                    </span>
                    <span className="text-xs font-medium text-[#15803D] tabular-nums">
                      {partnerWhatsapp}
                    </span>
                  </div>
                  <a
                    href={buildDirectWhatsappUrl(partnerWhatsapp, introMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-medium text-white hover:bg-[#166534] active:scale-[0.98] transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('chatOnWhatsappWith')} · {profile.fullName}
                  </a>
                </div>
              ) : isIncomingPending ? (
                <div className="rounded-2xl bg-[#FBFBFD] border border-black/10 p-4 space-y-3">
                  <p className="text-sm font-medium text-[#1D1D1F]">
                    {tf('sentYouRequest', { name: profile.fullName })}
                  </p>
                  <p className="text-sm text-[#424245] italic">“{interest?.introMessage}”</p>
                  {errorText && <p className="text-xs text-[#C81E4A]">{errorText}</p>}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleAccept}
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-medium text-white hover:bg-[#166534] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {submitting ? t('sendingText') : t('acceptShareWhatsapp')}
                  </button>
                </div>
              ) : isPending ? (
                <div className="rounded-2xl bg-[#F2F2F7] p-4 space-y-2">
                  <p className="text-sm font-medium text-[#1D1D1F]">
                    {t('requestPending')} — {profile.fullName}
                  </p>
                  <p className="text-xs text-[#6E6E73]">
                    {tf('pendingSafetyNote', { name: profile.fullName })}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleMemberInterestSubmit} className="space-y-3">
                  <input
                    type="text"
                    name="company_website"
                    value={botTrap}
                    onChange={(e) => setBotTrap(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between">
                    <label htmlFor="member-intro" className="text-xs font-medium text-[#424245]">
                      {t('whatsappIntroLabel')}
                    </label>
                    <span className="text-xs text-[#6E6E73] tabular-nums">
                      {introMessage.length}/300
                    </span>
                  </div>
                  <textarea
                    id="member-intro"
                    rows={3}
                    maxLength={300}
                    value={introMessage}
                    onChange={(e) => setIntroMessage(e.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#FBFBFD] px-4 py-3 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
                  />
                  {errorText && (
                    <div className="flex items-center justify-between gap-2 text-xs text-[#C81E4A]">
                      <span>{errorText}</span>
                      {user && !myWhatsapp && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onGoToBiodata();
                          }}
                          className="underline font-medium shrink-0 cursor-pointer"
                        >
                          {t('myBiodataBtn')}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(profile)}
                      className="min-h-[48px] px-4 rounded-xl border border-black/10 text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark className={`w-4 h-4 ${isShortlisted ? 'fill-[#C81E4A] text-[#C81E4A]' : ''}`} />
                      {isShortlisted ? t('savedBtn') : t('shortlistBtn')}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C81E4A] px-5 py-3 text-sm font-medium text-white hover:bg-[#AE1940] active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {!user
                        ? t('signInToRequestWhatsapp')
                        : submitting
                        ? t('sendingText')
                        : t('requestWhatsappConnect')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* Community Showcase Profile: Immediate WhatsApp Share / Intro Composer */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="community-intro" className="text-xs font-medium text-[#424245]">
                  {t('whatsappIntroLabel')}
                </label>
                <button
                  type="button"
                  onClick={handleCopyIntro}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t('copiedText') : t('copyText')}
                </button>
              </div>
              <textarea
                id="community-intro"
                rows={3}
                maxLength={300}
                value={introMessage}
                onChange={(e) => setIntroMessage(e.target.value)}
                className="w-full rounded-2xl border border-black/10 bg-[#FBFBFD] px-4 py-3 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
              <p className="text-xs text-[#6E6E73]">
                {t('demoBiodataDetail')}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleShortlist(profile)}
                  className="min-h-[48px] px-4 rounded-xl border border-black/10 text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className={`w-4 h-4 ${isShortlisted ? 'fill-[#C81E4A] text-[#C81E4A]' : ''}`} />
                  {isShortlisted ? t('savedBtn') : t('shortlistBtn')}
                </button>
                <a
                  href={
                    profile.conciergeWhatsapp
                      ? buildDirectWhatsappUrl(
                          profile.conciergeWhatsapp,
                          `${introMessage}\n\n${buildBiodataShareText(profile, brandName)}`
                        )
                      : buildShareWhatsappUrl(
                          `${introMessage}\n\n${buildBiodataShareText(profile, brandName)}`
                        )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCommunityWhatsappClick}
                  className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-medium text-white hover:bg-[#166534] active:scale-[0.98] transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t('connectViaWhatsapp')}
                </a>
              </div>
            </div>
          )}

          {!isOwnProfile && (
            <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3 text-xs text-[#6E6E73]">
              <button
                type="button"
                disabled={blocking}
                onClick={async () => {
                  if (!user) {
                    onSignIn();
                    return;
                  }
                  setBlocking(true);
                  try {
                    await onBlockUser(profile.uid, profile.fullName);
                    onClose();
                  } catch (err) {
                    setErrorText(err instanceof Error ? err.message : t('errUnableHide'));
                  } finally {
                    setBlocking(false);
                  }
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 hover:text-[#1D1D1F] transition-colors cursor-pointer disabled:opacity-50"
              >
                <EyeOff className="w-3.5 h-3.5" />
                {blocking ? t('hidingBtn') : t('hideBlockBtn')}
              </button>

              {isMemberProfile && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenReport({
                      uid: profile.uid,
                      fullName: profile.fullName,
                      isMember: true,
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 hover:text-[#C81E4A] transition-colors cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {t('reportConcernBtn')}
                </button>
              )}
            </div>
          )}

          {canModerate && isMemberProfile && !isOwnProfile && onDeveloperKillSwitch && (
            <div className="pt-3 border-t border-black/[0.06] space-y-3">
              {!showKillPanel ? (
                <button
                  type="button"
                  onClick={() => {
                    setKillError('');
                    setShowKillPanel(true);
                  }}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C81E4A]/30 bg-[#FFF8F6] px-4 py-2 text-xs font-semibold text-[#C81E4A] hover:bg-[#C81E4A]/10 transition-colors cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  {t('devStopDisplayBtn')}
                </button>
              ) : (
                <div className="rounded-2xl border border-[#C81E4A]/25 bg-[#FFF8F6] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#C81E4A]" />
                        {t('devStopPanelTitle')}
                      </p>
                      <p className="text-[11px] text-[#424245] leading-relaxed">
                        {t('devStopPanelDesc')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="dev-kill-reason"
                      className="block text-[11px] font-medium text-[#424245]"
                    >
                      {t('devStopReasonLabel')}
                    </label>
                    <select
                      id="dev-kill-reason"
                      value={killReason}
                      onChange={(e) => setKillReason(e.target.value as ModerationReason)}
                      className="w-full min-h-[40px] rounded-xl border border-black/10 bg-white px-3 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30"
                    >
                      <option value="inappropriate_photo">{t('safetyReasonPhotoLabel')}</option>
                      <option value="abusive_text">{t('safetyReasonAbuseLabel')}</option>
                      <option value="scam_or_money">{t('safetyReasonScamLabel')}</option>
                      <option value="fake_profile">{t('safetyReasonFakeLabel')}</option>
                      <option value="harassment">{t('safetyReasonHarassLabel')}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="dev-kill-note"
                      className="block text-[11px] font-medium text-[#424245]"
                    >
                      {t('devStopNoteLabel')}
                    </label>
                    <textarea
                      id="dev-kill-note"
                      rows={2}
                      maxLength={240}
                      value={killNote}
                      onChange={(e) => setKillNote(e.target.value)}
                      placeholder={t('devStopNotePlaceholder')}
                      className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30"
                    />
                  </div>

                  {killError && <p className="text-xs font-medium text-[#C81E4A]">{killError}</p>}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={killing}
                      onClick={() => setShowKillPanel(false)}
                      className="min-h-[44px] px-4 rounded-xl border border-black/10 bg-white text-xs font-medium text-[#424245] hover:bg-[#F2F2F7] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t('dismissBtn')}
                    </button>
                    <button
                      type="button"
                      disabled={killing}
                      onClick={async () => {
                        setKillError('');
                        setKilling(true);
                        try {
                          await onDeveloperKillSwitch(profile, killReason, killNote);
                        } catch (err) {
                          setKillError(err instanceof Error ? err.message : t('safetyUnableSubmit'));
                        } finally {
                          setKilling(false);
                        }
                      }}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-[#C81E4A] text-white text-xs font-semibold hover:bg-[#AE1940] active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-60 cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {killing ? t('devStoppingBtn') : t('devStopConfirmBtn')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
