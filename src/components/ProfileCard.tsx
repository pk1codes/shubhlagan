import React, { useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { computeCoupleCompatibility } from '../lib/compatibility';
import { sanitizePhotoUrl } from '../lib/security';
import type { InterestRecord, MarriageProfile } from '../types';

interface ProfileCardProps {
  profile: MarriageProfile;
  viewerProfile?: MarriageProfile | null;
  isShortlisted: boolean;
  interest?: InterestRecord;
  isOwnProfile: boolean;
  flagTier?: 0 | 1 | 2;
  onToggleShortlist: (profile: MarriageProfile) => void;
  onSelect: (profile: MarriageProfile) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  viewerProfile = null,
  isShortlisted,
  interest,
  isOwnProfile,
  flagTier = 0,
  onToggleShortlist,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [veilDismissed, setVeilDismissed] = useState(false);
  const { t, tf, localizeOption } = useLanguage();

  const compat =
    !isOwnProfile && viewerProfile
      ? computeCoupleCompatibility(viewerProfile, profile)
      : null;

  const photos = [profile.photoUrl || '', profile.photoUrl2 || '']
    .map((u) => sanitizePhotoUrl(u))
    .filter((u): u is string => Boolean(u));
  const activePhoto = photos[photoIdx] || photos[0] || '';
  const showSafetyVeil = flagTier === 1 && !veilDismissed && Boolean(activePhoto) && !imgError;

  const initials = (profile.fullName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const isAccepted = interest?.status === 'accepted';
  const isPending = interest?.status === 'pending';
  const isSample = profile.source === 'community';

  return (
    <article className="group bg-white rounded-3xl border border-black/[0.06] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.07)] transition-shadow duration-200 flex flex-col">
      {/* 3:4 Portrait */}
      <div className="relative aspect-[3/4] w-full bg-[#F2F2F7] overflow-hidden">
        {isSample && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3.5 py-2 bg-white/80 backdrop-blur-md border-b border-black/[0.06]">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#1D1D1F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C81E4A]" aria-hidden="true" />
              {t('sampleProfile')}
            </span>
            <span className="text-[10px] font-medium text-[#6E6E73]">
              {t('demoBiodata')}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => onSelect(profile)}
          className="w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A]"
        >
          {activePhoto && !imgError ? (
            <img
              src={activePhoto}
              alt={`${profile.fullName}, ${profile.age} from ${profile.city}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              loading="lazy"
              className={`w-full h-full object-cover object-top transition-transform duration-300 ${
                showSafetyVeil ? 'blur-xl scale-110' : 'group-hover:scale-[1.02]'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F5EEF1] via-[#F2F2F7] to-[#EDEAF0] p-6">
              <span className="font-display text-4xl font-semibold text-[#C81E4A] tracking-tight">
                {initials || 'S'}
              </span>
              <span className="mt-2 text-xs text-[#6E6E73]">{profile.city}</span>
            </div>
          )}
        </button>

        {showSafetyVeil && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setVeilDismissed(true);
            }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/35 backdrop-blur-sm px-4 text-center text-white cursor-pointer"
          >
            <span className="rounded-xl bg-black/60 px-3.5 py-2 text-xs font-medium leading-snug">
              {t('photoVeiledTap')}
            </span>
          </button>
        )}

        {photos.length > 1 && (
          <>
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-1 flex-1 pr-3">
                {photos.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      idx === photoIdx ? 'bg-white' : 'bg-white/45'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1 pointer-events-auto">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgError(false);
                    setPhotoIdx((i) => (i === 0 ? photos.length - 1 : i - 1));
                  }}
                  className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/65 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgError(false);
                    setPhotoIdx((i) => (i + 1) % photos.length);
                  }}
                  className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/65 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelect(profile)}
              className="flex items-center gap-1.5 text-left cursor-pointer group/title min-w-0"
            >
              <h3 className="font-display text-lg font-semibold text-[#1D1D1F] tracking-tight truncate group-hover/title:text-[#C81E4A] transition-colors">
                {profile.fullName}
              </h3>
              {profile.isVerified && (
                <ShieldCheck
                  className="w-4 h-4 text-[#C81E4A] shrink-0"
                  aria-label={t('verifiedIdentityAria')}
                />
              )}
            </button>
          </div>

          {/* Unboxed Metadata with typographic separators */}
          <p className="mt-1 text-sm text-[#424245] tabular-nums truncate">
            {profile.age} {t('yrsLabel')} <span aria-hidden="true">·</span> {profile.height}{' '}
            <span aria-hidden="true">·</span> {profile.city}
            {profile.hometown && profile.hometown.toLowerCase() !== profile.city.toLowerCase()
              ? ` (${profile.hometown})`
              : ''}
          </p>

          <p className="mt-1.5 text-sm text-[#1D1D1F] font-medium truncate">
            {profile.profession}
            {profile.annualIncome && profile.annualIncome !== 'Prefer not to say' ? (
              <>
                {' '}
                <span aria-hidden="true" className="text-[#86868B] font-normal">·</span>{' '}
                <span className="tabular-nums text-[#1D1D1F]">{localizeOption(profile.annualIncome)}</span>
              </>
            ) : null}{' '}
            <span aria-hidden="true" className="text-[#86868B] font-normal">·</span>{' '}
            <span className="font-normal text-[#6E6E73]">{profile.education}</span>
          </p>

          <p className="mt-1 text-xs text-[#6E6E73] truncate">
            {localizeOption(profile.religion)} <span aria-hidden="true">·</span>{' '}
            {localizeOption(profile.motherTongue)} <span aria-hidden="true">·</span>{' '}
            {localizeOption(profile.maritalStatus)} <span aria-hidden="true">·</span>{' '}
            {localizeOption(profile.diet)}
          </p>

          {compat?.hasViewerComparison && (
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex-1 h-1 rounded-full bg-[#F2F2F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C81E4A]"
                  style={{ width: `${compat.overallPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#C81E4A] tabular-nums whitespace-nowrap">
                {compat.astro.applicable
                  ? tf('snapshotCardFitGuna', {
                      pct: compat.overallPercent,
                      guna: compat.astro.gunaTotal,
                    })
                  : tf('snapshotCardFitOnly', { pct: compat.overallPercent })}
              </span>
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="flex items-center gap-2 pt-3 border-t border-black/[0.06]">
          <button
            type="button"
            onClick={() => onToggleShortlist(profile)}
            disabled={isOwnProfile}
            aria-label={isShortlisted ? `Remove ${profile.fullName} from shortlist` : `Shortlist ${profile.fullName}`}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isShortlisted
                ? 'border-[#C81E4A]/30 bg-[#C81E4A]/8 text-[#C81E4A]'
                : 'border-black/10 bg-white text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F2F2F7]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isShortlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onSelect(profile)}
            className={`min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              isOwnProfile
                ? 'bg-[#F2F2F7] text-[#1D1D1F] hover:bg-[#E5E5EA]'
                : isAccepted
                ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                : isPending
                ? 'bg-[#F2F2F7] text-[#424245] hover:bg-[#E5E5EA]'
                : 'bg-[#1D1D1F] text-white hover:bg-[#333336]'
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            {isOwnProfile
              ? t('yourProfile')
              : isAccepted
              ? t('whatsappReady')
              : isPending
              ? t('requestPending')
              : t('connectViaWhatsapp')}
          </button>
        </div>
      </div>
    </article>
  );
};
