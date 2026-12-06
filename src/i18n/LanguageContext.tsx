import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getLanguageMeta,
  INDIAN_LANGUAGES,
  TRANSLATIONS,
  type IndianLanguageMeta,
  type LanguageCode,
  type TranslationKey as BaseTranslationKey,
} from './languages';
import { LEGAL_TRANSLATIONS, type LegalTranslationKey } from './legalTranslations';
import { UI_TRANSLATIONS_A, type UiATranslationKey } from './uiTranslationsA';
import { UI_TRANSLATIONS_B, type UiBTranslationKey } from './uiTranslationsB';
import { COMPAT_TRANSLATIONS, type CompatTranslationKey } from './compatTranslations';
import {
  NOTIFICATION_TRANSLATIONS,
  type NotificationTranslationKey,
} from './notificationTranslations';
import {
  MODERATION_TRANSLATIONS,
  type ModerationTranslationKey,
} from './moderationTranslations';

export type AllTranslationKey =
  | BaseTranslationKey
  | LegalTranslationKey
  | UiATranslationKey
  | UiBTranslationKey
  | CompatTranslationKey
  | NotificationTranslationKey
  | ModerationTranslationKey;

const STORAGE_KEY = 'shadiya_ui_language';

const OPTION_KEY_MAP: Record<string, AllTranslationKey> = {
  Bride: 'optBride',
  Groom: 'optGroom',
  Hindu: 'optHindu',
  Muslim: 'optMuslim',
  Sikh: 'optSikh',
  Christian: 'optChristian',
  Jain: 'optJain',
  Buddhist: 'optBuddhist',
  Parsi: 'optParsi',
  Other: 'optOther',
  Hindi: 'optLangHindi',
  Punjabi: 'optLangPunjabi',
  Marathi: 'optLangMarathi',
  Gujarati: 'optLangGujarati',
  Tamil: 'optLangTamil',
  Telugu: 'optLangTelugu',
  Kannada: 'optLangKannada',
  Malayalam: 'optLangMalayalam',
  Bengali: 'optLangBengali',
  Urdu: 'optLangUrdu',
  Odia: 'optLangOdia',
  English: 'optLangEnglish',
  'Never Married': 'optNeverMarried',
  Divorced: 'optDivorced',
  Widowed: 'optWidowed',
  Vegetarian: 'optVegetarian',
  'Non-Vegetarian': 'optNonVegetarian',
  Eggetarian: 'optEggetarian',
  Self: 'optSelf',
  Parents: 'optParents',
  Sibling: 'optSibling',
  Relative: 'optRelative',
  'Marrying within 6 months': 'optTimeline6m',
  'Marrying within 1 year': 'optTimeline1y',
  'Getting to know first': 'optTimelineKnow',
  'Prefer not to say': 'optIncomePreferNot',
  'Under ₹5 LPA': 'optIncomeUnder5',
  'Homemaker / Studying': 'optIncomeHomemaker',
  pending: 'statusPending',
  accepted: 'statusAccepted',
  declined: 'statusDeclined',
  match_horoscope: 'astroPrefMatch',
  open: 'astroPrefOpen',
  unspecified: 'optUnspecified',
  non_manglik: 'optManglikNo',
  anshik: 'optManglikAnshik',
  manglik: 'optManglikYes',
  unsure: 'optManglikUnsure',
  calm_dialogue: 'optCalmDialogue',
  space_first: 'optSpaceFirst',
  practical_solver: 'optPracticalSolver',
  warm_expressive: 'optWarmExpressive',
  homebody: 'optHomebody',
  balanced_ambivert: 'optBalancedAmbivert',
  social_outgoing: 'optSocialOutgoing',
  early_mindful: 'optEarlyMindful',
  balanced_routine: 'optBalancedRoutine',
  night_spontaneous: 'optNightSpontaneous',
  career_duo: 'optCareerDuo',
  work_life_blend: 'optWorkLifeBlend',
  family_first: 'optFamilyFirst',
  nuclear: 'optNuclear',
  separate_nearby: 'optSeparateNearby',
  joint: 'optJoint',
  independent_couple: 'optIndependentCouple',
  consultative: 'optConsultative',
  elder_guided: 'optElderGuided',
  want_soon: 'optWantSoon',
  open_later: 'optOpenLater',
  prefer_childfree: 'optPreferChildfree',
  open_abroad: 'optOpenAbroad',
  flexible_india: 'optFlexibleIndia',
  rooted_city: 'optRootedCity',
  traditional: 'optTraditional',
  festive_modern: 'optFestiveModern',
  secular_minimal: 'optSecularMinimal',
  mindful_saver: 'optMindfulSaver',
  balanced_enjoy: 'optBalancedEnjoy',
  lifestyle_forward: 'optLifestyleForward',
  dual_income: 'optDualIncome',
  flexible_either: 'optFlexibleEither',
  primary_provider: 'optPrimaryProvider',
  own_home_early: 'optOwnHomeEarly',
  co_build_pace: 'optCoBuildPace',
  invest_asset_light: 'optInvestAssetLight',
  simple_debt_free: 'optSimpleDebtFree',
  moderate_celebration: 'optModerateCelebration',
  grand_traditional: 'optGrandTraditional',
  varna: 'kootaVarna',
  vashya: 'kootaVashya',
  tara: 'kootaTara',
  yoni: 'kootaYoni',
  maitri: 'kootaMaitri',
  gana: 'kootaGana',
  bhakoot: 'kootaBhakoot',
  nadi: 'kootaNadi',
  ashwini: 'nak_ashwini',
  bharani: 'nak_bharani',
  krittika: 'nak_krittika',
  rohini: 'nak_rohini',
  mrigashira: 'nak_mrigashira',
  ardra: 'nak_ardra',
  punarvasu: 'nak_punarvasu',
  pushya: 'nak_pushya',
  ashlesha: 'nak_ashlesha',
  magha: 'nak_magha',
  purva_phalguni: 'nak_purva_phalguni',
  uttara_phalguni: 'nak_uttara_phalguni',
  hasta: 'nak_hasta',
  chitra: 'nak_chitra',
  swati: 'nak_swati',
  vishakha: 'nak_vishakha',
  anuradha: 'nak_anuradha',
  jyeshtha: 'nak_jyeshtha',
  mula: 'nak_mula',
  purva_ashadha: 'nak_purva_ashadha',
  uttara_ashadha: 'nak_uttara_ashadha',
  shravana: 'nak_shravana',
  dhanishta: 'nak_dhanishta',
  shatabhisha: 'nak_shatabhisha',
  purva_bhadrapada: 'nak_purva_bhadrapada',
  uttara_bhadrapada: 'nak_uttara_bhadrapada',
  revati: 'nak_revati',
  mesha: 'rashi_mesha',
  vrishabha: 'rashi_vrishabha',
  mithuna: 'rashi_mithuna',
  karka: 'rashi_karka',
  simha: 'rashi_simha',
  kanya: 'rashi_kanya',
  tula: 'rashi_tula',
  vrishchika: 'rashi_vrishchika',
  dhanu: 'rashi_dhanu',
  makara: 'rashi_makara',
  kumbha: 'rashi_kumbha',
  meena: 'rashi_meena',
};

function lookupTranslation(language: LanguageCode, key: AllTranslationKey): string {
  const base = TRANSLATIONS[language] as Record<string, string>;
  const legal = LEGAL_TRANSLATIONS[language] as Record<string, string>;
  const uiA = UI_TRANSLATIONS_A[language] as Record<string, string>;
  const uiB = UI_TRANSLATIONS_B[language] as Record<string, string>;
  const compat = COMPAT_TRANSLATIONS[language] as Record<string, string>;
  const notif = NOTIFICATION_TRANSLATIONS[language] as Record<string, string>;
  const mod = MODERATION_TRANSLATIONS[language] as Record<string, string>;

  const found = base[key] ?? legal[key] ?? uiA[key] ?? uiB[key] ?? compat[key] ?? notif[key] ?? mod[key];
  if (found !== undefined) return found;

  const enBase = TRANSLATIONS.en as Record<string, string>;
  const enLegal = LEGAL_TRANSLATIONS.en as Record<string, string>;
  const enUiA = UI_TRANSLATIONS_A.en as Record<string, string>;
  const enUiB = UI_TRANSLATIONS_B.en as Record<string, string>;
  const enCompat = COMPAT_TRANSLATIONS.en as Record<string, string>;
  const enNotif = NOTIFICATION_TRANSLATIONS.en as Record<string, string>;
  const enMod = MODERATION_TRANSLATIONS.en as Record<string, string>;
  return enBase[key] ?? enLegal[key] ?? enUiA[key] ?? enUiB[key] ?? enCompat[key] ?? enNotif[key] ?? enMod[key] ?? key;
}

function interpolateVars(template: string, vars: Record<string, string | number>): string {
  let result = template;
  for (const [k, v] of Object.entries(vars)) {
    result = result.replaceAll(`{${k}}`, String(v));
  }
  return result;
}

function translateOptionValue(language: LanguageCode, value: string): string {
  if (value === '₹1 Cr+') {
    return lookupTranslation(language, 'optIncomeOneCrPlus');
  }
  if (value === '₹50 LPA+') {
    return lookupTranslation(language, 'optIncomeFiftyPlus');
  }
  const rangeMatch = value.match(/^₹(\d+[–-]\d+)\s+LPA$/);
  if (rangeMatch) {
    return interpolateVars(lookupTranslation(language, 'incomeRangePerYr'), {
      range: rangeMatch[1],
    });
  }
  const mappedKey = OPTION_KEY_MAP[value];
  if (!mappedKey) return value;
  return lookupTranslation(language, mappedKey);
}

interface LanguageContextValue {
  language: LanguageCode;
  languageMeta: IndianLanguageMeta;
  setLanguage: (code: LanguageCode) => void;
  setTitleBadgeCount: (count: number) => void;
  t: (key: AllTranslationKey) => string;
  tf: (key: AllTranslationKey, vars: Record<string, string | number>) => string;
  localizeOption: (value: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
    const browserLang = (window.navigator.language || 'en').split('-')[0]?.toLowerCase() as LanguageCode;
    if (browserLang && browserLang in TRANSLATIONS) {
      return browserLang;
    }
  } catch {
    // Ignore storage access failures in private/restricted contexts
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => detectInitialLanguage());
  const [titleBadgeCount, setTitleBadgeCount] = useState(0);

  useEffect(() => {
    document.documentElement.lang = language;
    const baseTitle = TRANSLATIONS[language].footerTagline || TRANSLATIONS[language].brandName;
    document.title = titleBadgeCount > 0 ? `(${titleBadgeCount}) ${baseTitle}` : baseTitle;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage access failures
    }
  }, [language, titleBadgeCount]);

  const setLanguage = useCallback((code: LanguageCode) => {
    if (code in TRANSLATIONS) {
      setLanguageState(code);
    }
  }, []);

  const t = useCallback(
    (key: AllTranslationKey): string => lookupTranslation(language, key),
    [language]
  );

  const tf = useCallback(
    (key: AllTranslationKey, vars: Record<string, string | number>): string =>
      interpolateVars(lookupTranslation(language, key), vars),
    [language]
  );

  const localizeOption = useCallback(
    (value: string): string => translateOptionValue(language, value),
    [language]
  );

  const languageMeta = useMemo(() => getLanguageMeta(language), [language]);

  const value = useMemo(
    () => ({
      language,
      languageMeta,
      setLanguage,
      setTitleBadgeCount,
      t,
      tf,
      localizeOption,
    }),
    [language, languageMeta, setLanguage, t, tf, localizeOption]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      languageMeta: INDIAN_LANGUAGES[0],
      setLanguage: () => {},
      setTitleBadgeCount: () => {},
      t: (key: AllTranslationKey) => lookupTranslation('en', key),
      tf: (key: AllTranslationKey, vars: Record<string, string | number>) =>
        interpolateVars(lookupTranslation('en', key), vars),
      localizeOption: (value: string) => translateOptionValue('en', value),
    };
  }
  return ctx;
}
