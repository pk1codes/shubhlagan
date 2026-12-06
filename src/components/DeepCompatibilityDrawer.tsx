import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Home,
  Lock,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  ASSET_PRIORITIES,
  ASTRO_PREFERENCES,
  CAREER_EXPECTATIONS,
  CHILDREN_VIEWS,
  CONFLICT_STYLES,
  countCompletedPillars,
  DAILY_RHYTHMS,
  deriveSiderealNakshatraRashi,
  ELDER_INVOLVEMENTS,
  getDefaultRashiForNakshatra,
  LIFE_BALANCES,
  LIVING_SETUPS,
  MANGLIK_OPTIONS,
  MONEY_STYLES,
  NAKSHATRA_LIST,
  RASHI_LIST,
  RELOCATION_OPTIONS,
  SOCIAL_ENERGIES,
  TRADITION_STYLES,
  WEDDING_OUTLOOKS,
} from '../lib/compatibility';
import type { NakshatraId, ProfileCompatibility, RashiId } from '../types';

type PillarTab = 'astro' | 'psych' | 'family' | 'economic';

interface DeepCompatibilityDrawerProps {
  value: ProfileCompatibility;
  onChange: (next: ProfileCompatibility) => void;
}

export const DeepCompatibilityDrawer: React.FC<DeepCompatibilityDrawerProps> = ({
  value,
  onChange,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [activePillar, setActivePillar] = useState<PillarTab>('astro');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [calcNote, setCalcNote] = useState('');
  const { t, tf, localizeOption } = useLanguage();

  const { completedPillars, totalPillars } = countCompletedPillars(value);
  const progressPct = Math.round((completedPillars / totalPillars) * 100);

  const patch = (partial: Partial<ProfileCompatibility>) => {
    onChange({ ...value, ...partial });
  };

  const handleCalculateBirth = () => {
    if (!birthDate) return;
    const res = deriveSiderealNakshatraRashi(birthDate, birthTime);
    if (!res) return;
    patch({
      astroPreference: 'match_horoscope',
      nakshatra: res.nakshatra,
      rashi: res.rashi,
    });
    const base = tf('astroCalcResult', {
      nakshatra: localizeOption(res.nakshatra),
      rashi: localizeOption(res.rashi),
    });
    setCalcNote(res.approximate ? `${base} ${t('astroCalcApprox')}` : base);
  };

  const astroSelected =
    value.astroPreference === 'open' ||
    Boolean(value.nakshatra && value.nakshatra !== 'unspecified');
  const psychSelected = [
    value.conflictStyle,
    value.socialEnergy,
    value.dailyRhythm,
    value.lifeBalance,
  ].some(Boolean);
  const familySelected = [
    value.livingSetup,
    value.elderInvolvement,
    value.childrenView,
    value.relocationOpenness,
    value.traditionStyle,
  ].some(Boolean);
  const econSelected = [
    value.moneyStyle,
    value.careerExpectation,
    value.assetPriority,
    value.weddingOutlook,
  ].some(Boolean);

  const tabs: { id: PillarTab; label: string; icon: React.ReactNode; done: boolean }[] = [
    {
      id: 'astro',
      label: t('pillarAstro'),
      icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
      done: astroSelected,
    },
    {
      id: 'psych',
      label: t('pillarPsych'),
      icon: <HeartHandshake className="w-3.5 h-3.5 shrink-0" />,
      done: psychSelected,
    },
    {
      id: 'family',
      label: t('pillarFamily'),
      icon: <Home className="w-3.5 h-3.5 shrink-0" />,
      done: familySelected,
    },
    {
      id: 'economic',
      label: t('pillarEconomic'),
      icon: <Wallet className="w-3.5 h-3.5 shrink-0" />,
      done: econSelected,
    },
  ];

  const renderTapGroup = <T extends string>(
    label: string,
    options: readonly T[],
    selected: T | undefined,
    onSelect: (opt: T) => void,
    colsClass = 'grid-cols-1 sm:grid-cols-3'
  ) => (
    <div className="space-y-2">
      <p className="text-xs font-medium text-[#424245]">{label}</p>
      <div className={`grid ${colsClass} gap-2`}>
        {options.map((opt) => {
          const isActive = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              aria-pressed={isActive}
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between gap-2 ${
                isActive
                  ? 'border-[#C81E4A] bg-[#FDF2F5] text-[#1D1D1F] shadow-[0_1px_4px_rgba(200,30,74,0.12)]'
                  : 'border-black/[0.08] bg-white text-[#424245] hover:border-black/20 hover:bg-[#FBFBFD]'
              }`}
            >
              <span className="leading-snug">{localizeOption(opt)}</span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                  isActive ? 'bg-[#C81E4A]' : 'bg-black/10'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-black/[0.08] bg-[#FBFBFD] overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C81E4A] shrink-0" />
            <span className="text-sm font-semibold text-[#1D1D1F]">
              {t('deepCompatTitle')}
            </span>
          </div>
          <p className="text-xs text-[#6E6E73] leading-relaxed">
            {t('deepCompatSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex flex-col items-end gap-1">
            <span className="text-[11px] font-semibold text-[#1D1D1F] tabular-nums">
              {tf('deepCompatBadge', { count: completedPillars })}
            </span>
            <div className="w-20 h-1.5 rounded-full bg-[#E5E5EA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C81E4A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <span className="min-h-[36px] px-3 rounded-xl border border-black/10 bg-white text-xs font-medium text-[#1D1D1F] inline-flex items-center gap-1.5 whitespace-nowrap">
            {expanded ? t('deepCompatCollapse') : t('deepCompatExpand')}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-5 pt-1 sm:px-5 sm:pb-6 space-y-5 border-t border-black/[0.06] bg-white">
          {/* Mobile Progress Strip */}
          <div className="sm:hidden pt-3 flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold text-[#1D1D1F] tabular-nums">
              {tf('deepCompatBadge', { count: completedPillars })}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-[#E5E5EA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C81E4A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* 4-Pillar Segmented Tabs */}
          <div className="pt-2 sm:pt-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#F2F2F7]">
            {tabs.map((tab) => {
              const isActive = activePillar === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePillar(tab.id)}
                  className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                  {tab.done && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Pillar 1: Indian Astro */}
          {activePillar === 'astro' && (
            <div className="space-y-4">
              {renderTapGroup(
                t('astroPrefLabel'),
                ASTRO_PREFERENCES,
                value.astroPreference || 'match_horoscope',
                (opt) => patch({ astroPreference: opt }),
                'grid-cols-1 sm:grid-cols-2'
              )}

              {value.astroPreference === 'open' ? (
                <p className="rounded-xl bg-[#F2F2F7] px-3.5 py-2.5 text-xs text-[#424245]">
                  {t('astroOpenHint')}
                </p>
              ) : (
                <>
                  <div className="rounded-2xl bg-[#FBFBFD] border border-black/[0.06] p-3.5 space-y-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#15803D]" />
                        {t('astroBirthHelperTitle')}
                      </p>
                      <p className="text-[11px] text-[#6E6E73]">{t('astroBirthHelperDesc')}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label
                          htmlFor="compat-dob"
                          className="block text-[11px] font-medium text-[#424245] mb-1"
                        >
                          {t('astroBirthDate')}
                        </label>
                        <input
                          id="compat-dob"
                          type="date"
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                          className="w-full min-h-[40px] rounded-xl border border-black/10 bg-white px-3 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="compat-tob"
                          className="block text-[11px] font-medium text-[#424245] mb-1"
                        >
                          {t('astroBirthTime')}
                        </label>
                        <input
                          id="compat-tob"
                          type="time"
                          value={birthTime}
                          onChange={(e) => setBirthTime(e.target.value)}
                          className="w-full min-h-[40px] rounded-xl border border-black/10 bg-white px-3 text-xs text-[#1D1D1F]"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!birthDate}
                        onClick={handleCalculateBirth}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t('astroCalcBtn')}
                      </button>
                    </div>
                    {calcNote && (
                      <p className="text-xs font-medium text-[#15803D]">{calcNote}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="compat-nakshatra"
                        className="block text-xs font-medium text-[#424245] mb-1.5"
                      >
                        {t('labelNakshatra')}
                      </label>
                      <select
                        id="compat-nakshatra"
                        value={value.nakshatra || 'unspecified'}
                        onChange={(e) => {
                          const nak = e.target.value as NakshatraId;
                          const autoRashi =
                            nak === 'unspecified'
                              ? 'unspecified'
                              : !value.rashi || value.rashi === 'unspecified'
                              ? getDefaultRashiForNakshatra(nak)
                              : value.rashi;
                          patch({
                            astroPreference: 'match_horoscope',
                            nakshatra: nak,
                            rashi: autoRashi,
                          });
                        }}
                        className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3 text-sm text-[#1D1D1F]"
                      >
                        <option value="unspecified">{t('optUnspecified')}</option>
                        {NAKSHATRA_LIST.map((nak) => (
                          <option key={nak} value={nak}>
                            {localizeOption(nak)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="compat-rashi"
                        className="block text-xs font-medium text-[#424245] mb-1.5"
                      >
                        {t('labelRashi')}
                      </label>
                      <select
                        id="compat-rashi"
                        value={value.rashi || 'unspecified'}
                        onChange={(e) =>
                          patch({
                            astroPreference: 'match_horoscope',
                            rashi: e.target.value as RashiId,
                          })
                        }
                        className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3 text-sm text-[#1D1D1F]"
                      >
                        <option value="unspecified">{t('optUnspecified')}</option>
                        {RASHI_LIST.map((r) => (
                          <option key={r} value={r}>
                            {localizeOption(r)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {renderTapGroup(
                    t('labelManglik'),
                    MANGLIK_OPTIONS,
                    value.manglik,
                    (opt) => patch({ manglik: opt }),
                    'grid-cols-2 sm:grid-cols-4'
                  )}
                </>
              )}
            </div>
          )}

          {/* Pillar 2: Modern Psychological Fit */}
          {activePillar === 'psych' && (
            <div className="space-y-4">
              {renderTapGroup(
                t('labelConflictStyle'),
                CONFLICT_STYLES,
                value.conflictStyle,
                (opt) => patch({ conflictStyle: opt }),
                'grid-cols-1 sm:grid-cols-2'
              )}
              {renderTapGroup(
                t('labelSocialEnergy'),
                SOCIAL_ENERGIES,
                value.socialEnergy,
                (opt) => patch({ socialEnergy: opt })
              )}
              {renderTapGroup(
                t('labelDailyRhythm'),
                DAILY_RHYTHMS,
                value.dailyRhythm,
                (opt) => patch({ dailyRhythm: opt })
              )}
              {renderTapGroup(
                t('labelLifeBalance'),
                LIFE_BALANCES,
                value.lifeBalance,
                (opt) => patch({ lifeBalance: opt })
              )}
            </div>
          )}

          {/* Pillar 3: Family Compatibility */}
          {activePillar === 'family' && (
            <div className="space-y-4">
              {renderTapGroup(
                t('labelLivingSetup'),
                LIVING_SETUPS,
                value.livingSetup,
                (opt) => patch({ livingSetup: opt })
              )}
              {renderTapGroup(
                t('labelElderInvolvement'),
                ELDER_INVOLVEMENTS,
                value.elderInvolvement,
                (opt) => patch({ elderInvolvement: opt })
              )}
              {renderTapGroup(
                t('labelChildrenView'),
                CHILDREN_VIEWS,
                value.childrenView,
                (opt) => patch({ childrenView: opt })
              )}
              {renderTapGroup(
                t('labelRelocation'),
                RELOCATION_OPTIONS,
                value.relocationOpenness,
                (opt) => patch({ relocationOpenness: opt })
              )}
              {renderTapGroup(
                t('labelTraditionStyle'),
                TRADITION_STYLES,
                value.traditionStyle,
                (opt) => patch({ traditionStyle: opt })
              )}
            </div>
          )}

          {/* Pillar 4: Economic Needs & Goals */}
          {activePillar === 'economic' && (
            <div className="space-y-4">
              {renderTapGroup(
                t('labelMoneyStyle'),
                MONEY_STYLES,
                value.moneyStyle,
                (opt) => patch({ moneyStyle: opt })
              )}
              {renderTapGroup(
                t('labelCareerExpectation'),
                CAREER_EXPECTATIONS,
                value.careerExpectation,
                (opt) => patch({ careerExpectation: opt })
              )}
              {renderTapGroup(
                t('labelAssetPriority'),
                ASSET_PRIORITIES,
                value.assetPriority,
                (opt) => patch({ assetPriority: opt })
              )}
              {renderTapGroup(
                t('labelWeddingOutlook'),
                WEDDING_OUTLOOKS,
                value.weddingOutlook,
                (opt) => patch({ weddingOutlook: opt })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
