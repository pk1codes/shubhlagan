import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Home,
  MessageSquareMore,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useLanguage, type AllTranslationKey } from '../i18n/LanguageContext';
import { computeCoupleCompatibility, countCompletedPillars } from '../lib/compatibility';
import type { MarriageProfile } from '../types';

interface CompatibilitySnapshotProps {
  viewerProfile: MarriageProfile | null;
  partnerProfile: MarriageProfile;
  isOwnProfile: boolean;
  onGoToBiodata: () => void;
  onCloseModal: () => void;
}

export const CompatibilitySnapshot: React.FC<CompatibilitySnapshotProps> = ({
  viewerProfile,
  partnerProfile,
  isOwnProfile,
  onGoToBiodata,
  onCloseModal,
}) => {
  const [showKootas, setShowKootas] = useState(false);
  const { t, tf, localizeOption } = useLanguage();

  const partnerComp = partnerProfile.compatibility;
  const partnerCount = countCompletedPillars(partnerComp);
  if (partnerCount.filledFields === 0) return null;

  const report = !isOwnProfile
    ? computeCoupleCompatibility(viewerProfile, partnerProfile)
    : null;

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const ringPct = report?.hasViewerComparison ? report.overallPercent : 0;
  const dashOffset = circumference - (ringPct / 100) * circumference;

  const partnerTraits: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (partnerComp?.astroPreference === 'open') {
    partnerTraits.push({
      icon: <Sparkles className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('pillarAstro'),
      value: t('snapshotAstroOpen'),
    });
  } else if (partnerComp?.nakshatra && partnerComp.nakshatra !== 'unspecified') {
    partnerTraits.push({
      icon: <Sparkles className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('labelNakshatra'),
      value: `${localizeOption(partnerComp.nakshatra)}${
        partnerComp.rashi && partnerComp.rashi !== 'unspecified'
          ? ` · ${localizeOption(partnerComp.rashi)}`
          : ''
      }`,
    });
  }
  if (partnerComp?.conflictStyle) {
    partnerTraits.push({
      icon: <HeartHandshake className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('pillarPsych'),
      value: localizeOption(partnerComp.conflictStyle),
    });
  }
  if (partnerComp?.livingSetup) {
    partnerTraits.push({
      icon: <Home className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('labelLivingSetup'),
      value: localizeOption(partnerComp.livingSetup),
    });
  }
  if (partnerComp?.childrenView) {
    partnerTraits.push({
      icon: <Home className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('labelChildrenView'),
      value: localizeOption(partnerComp.childrenView),
    });
  }
  if (partnerComp?.moneyStyle) {
    partnerTraits.push({
      icon: <Wallet className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('labelMoneyStyle'),
      value: localizeOption(partnerComp.moneyStyle),
    });
  }
  if (partnerComp?.careerExpectation) {
    partnerTraits.push({
      icon: <Wallet className="w-3.5 h-3.5 text-[#C81E4A]" />,
      label: t('labelCareerExpectation'),
      value: localizeOption(partnerComp.careerExpectation),
    });
  }

  return (
    <section
      aria-label={t('snapshotTitle')}
      className="rounded-2xl border border-black/[0.08] bg-[#FBFBFD] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-[#1D1D1F] tracking-tight">
            {t('snapshotTitle')}
          </h3>
          <p className="text-xs text-[#6E6E73] mt-0.5">
            {report?.hasViewerComparison
              ? t('snapshotSubtitleViewer')
              : t('snapshotSubtitlePreview')}
          </p>
        </div>

        {report?.hasViewerComparison && (
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="#E5E5EA"
                strokeWidth="4.5"
              />
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="#C81E4A"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute text-xs font-semibold text-[#1D1D1F] tabular-nums">
              {report.overallPercent}%
            </span>
          </div>
        )}
      </div>

      {report?.hasViewerComparison ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            {/* Pillar 1: Astro */}
            <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] truncate">
                  <Sparkles className="w-3.5 h-3.5 text-[#C81E4A] shrink-0" />
                  <span className="truncate">{t('pillarAstro')}</span>
                </span>
                <span className="font-semibold text-[#1D1D1F] tabular-nums shrink-0">
                  {report.astro.applicable
                    ? tf('snapshotGunaLabel', { guna: report.astro.gunaTotal })
                    : report.astro.reason === 'open'
                    ? t('snapshotAstroOpen')
                    : t('snapshotAstroIncomplete')}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    report.astro.applicable ? 'bg-[#C81E4A]' : 'bg-black/15'
                  }`}
                  style={{
                    width: `${report.astro.applicable ? Math.max(8, report.astro.percent) : 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Pillar 2: Mindset */}
            <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] truncate">
                  <HeartHandshake className="w-3.5 h-3.5 text-[#C81E4A] shrink-0" />
                  <span className="truncate">{t('pillarPsych')}</span>
                </span>
                <span className="font-semibold text-[#1D1D1F] tabular-nums shrink-0">
                  {report.psych.applicable ? `${report.psych.percent}%` : '—'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C81E4A] transition-all duration-300"
                  style={{ width: `${report.psych.applicable ? report.psych.percent : 0}%` }}
                />
              </div>
            </div>

            {/* Pillar 3: Family */}
            <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] truncate">
                  <Home className="w-3.5 h-3.5 text-[#C81E4A] shrink-0" />
                  <span className="truncate">{t('pillarFamily')}</span>
                </span>
                <span className="font-semibold text-[#1D1D1F] tabular-nums shrink-0">
                  {report.family.applicable ? `${report.family.percent}%` : '—'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C81E4A] transition-all duration-300"
                  style={{ width: `${report.family.applicable ? report.family.percent : 0}%` }}
                />
              </div>
            </div>

            {/* Pillar 4: Finances */}
            <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] truncate">
                  <Wallet className="w-3.5 h-3.5 text-[#C81E4A] shrink-0" />
                  <span className="truncate">{t('pillarEconomic')}</span>
                </span>
                <span className="font-semibold text-[#1D1D1F] tabular-nums shrink-0">
                  {report.economic.applicable ? `${report.economic.percent}%` : '—'}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F2F2F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C81E4A] transition-all duration-300"
                  style={{
                    width: `${report.economic.applicable ? report.economic.percent : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Interactive 8-Koota Ashtakoota Drawer */}
          {report.astro.applicable && (
            <div className="rounded-xl bg-white border border-black/[0.06] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowKootas((v) => !v)}
                aria-expanded={showKootas}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
              >
                <span>
                  {showKootas ? t('snapshotHideKoota') : t('snapshotExpandKoota')} ·{' '}
                  <span className="text-[#C81E4A] tabular-nums">
                    {tf('snapshotGunaLabel', { guna: report.astro.gunaTotal })}
                  </span>
                </span>
                {showKootas ? (
                  <ChevronUp className="w-4 h-4 text-[#6E6E73]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6E6E73]" />
                )}
              </button>

              {showKootas && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-black/[0.06] space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {report.astro.kootas.map((k) => {
                      const pct = Math.round((k.score / k.max) * 100);
                      return (
                        <div key={k.id} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#6E6E73]">{localizeOption(k.id)}</span>
                            <span className="font-semibold text-[#1D1D1F] tabular-nums">
                              {k.score}/{k.max}
                            </span>
                          </div>
                          <div className="h-1 w-full rounded-full bg-[#F2F2F7] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#C81E4A]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {report.astro.manglikAlignment !== 'neutral' && (
                    <p className="text-[11px] font-medium text-[#424245]">
                      {report.astro.manglikAlignment === 'aligned'
                        ? t('snapshotManglikAligned')
                        : report.astro.manglikAlignment === 'partial'
                        ? t('snapshotManglikPartial')
                        : t('snapshotManglikDiscuss')}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Visual Alignments & Worth Discussing Early */}
          {(report.alignments.length > 0 || report.discussEarly.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {report.alignments.length > 0 && (
                <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
                    {t('snapshotAlignmentsTitle')}
                  </p>
                  <ul className="space-y-1.5">
                    {report.alignments.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-start gap-1.5 text-xs text-[#1D1D1F] leading-snug"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                        <span>{t(item.key as AllTranslationKey)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.discussEarly.length > 0 && (
                <div className="rounded-xl bg-white border border-black/[0.06] p-3 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309]">
                    {t('snapshotDiscussTitle')}
                  </p>
                  <ul className="space-y-1.5">
                    {report.discussEarly.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-start gap-1.5 text-xs text-[#424245] leading-snug"
                      >
                        <MessageSquareMore className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                        <span>{t(item.key as AllTranslationKey)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {partnerTraits.slice(0, 6).map((trait, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white border border-black/[0.06] p-2.5 space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[11px] text-[#6E6E73]">
                  {trait.icon}
                  <span className="truncate">{trait.label}</span>
                </div>
                <p className="text-xs font-medium text-[#1D1D1F] truncate">{trait.value}</p>
              </div>
            ))}
          </div>

          {!isOwnProfile && (
            <button
              type="button"
              onClick={() => {
                onCloseModal();
                onGoToBiodata();
              }}
              className="min-h-[40px] w-full rounded-xl border border-[#C81E4A]/25 bg-white text-xs font-medium text-[#C81E4A] hover:bg-[#FDF2F5] transition-colors cursor-pointer"
            >
              {t('snapshotUnlockCta')}
            </button>
          )}
        </div>
      )}
    </section>
  );
};
