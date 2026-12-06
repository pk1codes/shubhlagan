import type {
  AssetPriorityOption,
  AstroPreference,
  CareerExpectationOption,
  ChildrenViewOption,
  ConflictStyleOption,
  DailyRhythmOption,
  ElderInvolvementOption,
  LifeBalanceOption,
  LivingSetupOption,
  ManglikOption,
  MarriageProfile,
  MoneyStyleOption,
  NakshatraId,
  ProfileCompatibility,
  RashiId,
  RelocationOption,
  SocialEnergyOption,
  TraditionStyleOption,
  WeddingOutlookOption,
} from '../types';

export const NAKSHATRA_LIST: NakshatraId[] = [
  'ashwini',
  'bharani',
  'krittika',
  'rohini',
  'mrigashira',
  'ardra',
  'punarvasu',
  'pushya',
  'ashlesha',
  'magha',
  'purva_phalguni',
  'uttara_phalguni',
  'hasta',
  'chitra',
  'swati',
  'vishakha',
  'anuradha',
  'jyeshtha',
  'mula',
  'purva_ashadha',
  'uttara_ashadha',
  'shravana',
  'dhanishta',
  'shatabhisha',
  'purva_bhadrapada',
  'uttara_bhadrapada',
  'revati',
];

export const RASHI_LIST: RashiId[] = [
  'mesha',
  'vrishabha',
  'mithuna',
  'karka',
  'simha',
  'kanya',
  'tula',
  'vrishchika',
  'dhanu',
  'makara',
  'kumbha',
  'meena',
];

export const ASTRO_PREFERENCES: AstroPreference[] = ['match_horoscope', 'open'];
export const MANGLIK_OPTIONS: ManglikOption[] = ['non_manglik', 'anshik', 'manglik', 'unsure'];
export const CONFLICT_STYLES: ConflictStyleOption[] = [
  'calm_dialogue',
  'space_first',
  'practical_solver',
  'warm_expressive',
];
export const SOCIAL_ENERGIES: SocialEnergyOption[] = [
  'homebody',
  'balanced_ambivert',
  'social_outgoing',
];
export const DAILY_RHYTHMS: DailyRhythmOption[] = [
  'early_mindful',
  'balanced_routine',
  'night_spontaneous',
];
export const LIFE_BALANCES: LifeBalanceOption[] = [
  'career_duo',
  'work_life_blend',
  'family_first',
];
export const LIVING_SETUPS: LivingSetupOption[] = ['nuclear', 'separate_nearby', 'joint'];
export const ELDER_INVOLVEMENTS: ElderInvolvementOption[] = [
  'independent_couple',
  'consultative',
  'elder_guided',
];
export const CHILDREN_VIEWS: ChildrenViewOption[] = [
  'want_soon',
  'open_later',
  'prefer_childfree',
];
export const RELOCATION_OPTIONS: RelocationOption[] = [
  'open_abroad',
  'flexible_india',
  'rooted_city',
];
export const TRADITION_STYLES: TraditionStyleOption[] = [
  'festive_modern',
  'traditional',
  'secular_minimal',
];
export const MONEY_STYLES: MoneyStyleOption[] = [
  'mindful_saver',
  'balanced_enjoy',
  'lifestyle_forward',
];
export const CAREER_EXPECTATIONS: CareerExpectationOption[] = [
  'dual_income',
  'flexible_either',
  'primary_provider',
];
export const ASSET_PRIORITIES: AssetPriorityOption[] = [
  'own_home_early',
  'co_build_pace',
  'invest_asset_light',
];
export const WEDDING_OUTLOOKS: WeddingOutlookOption[] = [
  'simple_debt_free',
  'moderate_celebration',
  'grand_traditional',
];

export function sanitizeCompatibility(
  raw?: ProfileCompatibility | null
): ProfileCompatibility | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: ProfileCompatibility = {};

  if (raw.astroPreference && ASTRO_PREFERENCES.includes(raw.astroPreference)) {
    out.astroPreference = raw.astroPreference;
  }
  if (raw.nakshatra && (raw.nakshatra === 'unspecified' || NAKSHATRA_LIST.includes(raw.nakshatra))) {
    out.nakshatra = raw.nakshatra;
  }
  if (raw.rashi && (raw.rashi === 'unspecified' || RASHI_LIST.includes(raw.rashi))) {
    out.rashi = raw.rashi;
  }
  if (raw.manglik && MANGLIK_OPTIONS.includes(raw.manglik)) {
    out.manglik = raw.manglik;
  }
  if (raw.conflictStyle && CONFLICT_STYLES.includes(raw.conflictStyle)) {
    out.conflictStyle = raw.conflictStyle;
  }
  if (raw.socialEnergy && SOCIAL_ENERGIES.includes(raw.socialEnergy)) {
    out.socialEnergy = raw.socialEnergy;
  }
  if (raw.dailyRhythm && DAILY_RHYTHMS.includes(raw.dailyRhythm)) {
    out.dailyRhythm = raw.dailyRhythm;
  }
  if (raw.lifeBalance && LIFE_BALANCES.includes(raw.lifeBalance)) {
    out.lifeBalance = raw.lifeBalance;
  }
  if (raw.livingSetup && LIVING_SETUPS.includes(raw.livingSetup)) {
    out.livingSetup = raw.livingSetup;
  }
  if (raw.elderInvolvement && ELDER_INVOLVEMENTS.includes(raw.elderInvolvement)) {
    out.elderInvolvement = raw.elderInvolvement;
  }
  if (raw.childrenView && CHILDREN_VIEWS.includes(raw.childrenView)) {
    out.childrenView = raw.childrenView;
  }
  if (raw.relocationOpenness && RELOCATION_OPTIONS.includes(raw.relocationOpenness)) {
    out.relocationOpenness = raw.relocationOpenness;
  }
  if (raw.traditionStyle && TRADITION_STYLES.includes(raw.traditionStyle)) {
    out.traditionStyle = raw.traditionStyle;
  }
  if (raw.moneyStyle && MONEY_STYLES.includes(raw.moneyStyle)) {
    out.moneyStyle = raw.moneyStyle;
  }
  if (raw.careerExpectation && CAREER_EXPECTATIONS.includes(raw.careerExpectation)) {
    out.careerExpectation = raw.careerExpectation;
  }
  if (raw.assetPriority && ASSET_PRIORITIES.includes(raw.assetPriority)) {
    out.assetPriority = raw.assetPriority;
  }
  if (raw.weddingOutlook && WEDDING_OUTLOOKS.includes(raw.weddingOutlook)) {
    out.weddingOutlook = raw.weddingOutlook;
  }

  return Object.keys(out).length > 0 ? out : undefined;
}

// --- Local In-Browser Sidereal Moon Solver (Zero PII Uploaded) ---
export function deriveSiderealNakshatraRashi(
  dateStr: string,
  timeStr?: string,
  utcOffsetHours = 5.5
): { nakshatra: NakshatraId; rashi: RashiId; approximate: boolean } | null {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [year, month, day] = parts;
  if (year < 1940 || year > 2015 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  let hourDecimal = 12;
  let approximate = true;
  if (timeStr && /^\d{1,2}:\d{2}$/.test(timeStr.trim())) {
    const [hh, mm] = timeStr.trim().split(':').map(Number);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      hourDecimal = hh + mm / 60;
      approximate = false;
    }
  }

  const utcMillis = Date.UTC(year, month - 1, day, 0, 0, 0) + (hourDecimal - utcOffsetHours) * 3600000;
  const jd = utcMillis / 86400000 + 2440587.5;
  const d = jd - 2451545.0; // Days since J2000.0

  const deg2rad = Math.PI / 180;
  const norm = (deg: number) => ((deg % 360) + 360) % 360;

  // Mean lunar elements
  const L0 = norm(218.3164477 + 13.17639648 * d); // Mean longitude
  const Mm = norm(134.9633964 + 13.06499295 * d); // Moon's mean anomaly
  const Ms = norm(357.5291092 + 0.98560028 * d); // Sun's mean anomaly
  const D = norm(297.8501921 + 12.19074912 * d); // Mean elongation
  const F = norm(93.272095 + 13.22935024 * d); // Argument of latitude

  const tropicalLon =
    L0 +
    6.288774 * Math.sin(Mm * deg2rad) +
    1.274027 * Math.sin((2 * D - Mm) * deg2rad) +
    0.658314 * Math.sin(2 * D * deg2rad) +
    0.213618 * Math.sin(2 * Mm * deg2rad) -
    0.185116 * Math.sin(Ms * deg2rad) -
    0.114332 * Math.sin(2 * F * deg2rad);

  // Lahiri Ayanamsa (~23.853° at J2000 + 50.29"/year)
  const yearsFrom2000 = d / 365.25;
  const ayanamsa = 23.853 + (yearsFrom2000 * 50.29) / 3600;
  const siderealLon = norm(tropicalLon - ayanamsa);

  const nakIdx = Math.min(26, Math.max(0, Math.floor(siderealLon / (360 / 27))));
  const rashiIdx = Math.min(11, Math.max(0, Math.floor(siderealLon / 30)));

  return {
    nakshatra: NAKSHATRA_LIST[nakIdx],
    rashi: RASHI_LIST[rashiIdx],
    approximate,
  };
}

// --- Ashtakoota Metadata & Deterministic 36-Guna Engine ---
type PlanetLord = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn';
type VarnaType = 'brahmin' | 'kshatriya' | 'vaishya' | 'shudra';
type VashyaType = 'chatushpada' | 'manava' | 'jalachara' | 'vanachara' | 'keeta';
type GanaType = 'deva' | 'manushya' | 'rakshasa';
type NadiType = 'adi' | 'madhya' | 'antya';

interface NakshatraMeta {
  defaultRashi: RashiId;
  yoni: number; // 0..13
  gana: GanaType;
  nadi: NadiType;
}

const YONI_GROUP_BY_NAKSHATRA: number[] = [
  0, // Ashwini - Horse
  1, // Bharani - Elephant
  2, // Krittika - Sheep
  3, // Rohini - Serpent
  3, // Mrigashira - Serpent
  4, // Ardra - Dog
  5, // Punarvasu - Cat
  2, // Pushya - Sheep
  5, // Ashlesha - Cat
  6, // Magha - Rat
  6, // Purva Phalguni - Rat
  7, // Uttara Phalguni - Cow
  8, // Hasta - Buffalo
  9, // Chitra - Tiger
  8, // Swati - Buffalo
  9, // Vishakha - Tiger
  10, // Anuradha - Deer
  10, // Jyeshtha - Deer
  4, // Mula - Dog
  11, // Purva Ashadha - Monkey
  12, // Uttara Ashadha - Mongoose
  11, // Shravana - Monkey
  13, // Dhanishta - Lion
  0, // Shatabhisha - Horse
  13, // Purva Bhadrapada - Lion
  7, // Uttara Bhadrapada - Cow
  1, // Revati - Elephant
];

const GANA_BY_NAKSHATRA: GanaType[] = [
  'deva', 'manushya', 'rakshasa', 'manushya', 'deva', 'manushya', 'deva', 'deva', 'rakshasa',
  'rakshasa', 'manushya', 'manushya', 'deva', 'rakshasa', 'deva', 'rakshasa', 'deva', 'rakshasa',
  'rakshasa', 'manushya', 'manushya', 'deva', 'rakshasa', 'rakshasa', 'manushya', 'manushya', 'deva',
];

const NADI_BY_NAKSHATRA: NadiType[] = [
  'adi', 'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi', 'madhya', 'antya',
  'antya', 'madhya', 'adi', 'adi', 'madhya', 'antya', 'antya', 'madhya', 'adi',
  'adi', 'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi', 'madhya', 'antya',
];

const DEFAULT_RASHI_BY_NAKSHATRA: RashiId[] = [
  'mesha', 'mesha', 'vrishabha', 'vrishabha', 'mithuna', 'mithuna', 'karka', 'karka', 'karka',
  'simha', 'simha', 'kanya', 'kanya', 'tula', 'tula', 'vrishchika', 'vrishchika', 'vrishchika',
  'dhanu', 'dhanu', 'makara', 'makara', 'kumbha', 'kumbha', 'meena', 'meena', 'meena',
];

export function getDefaultRashiForNakshatra(nak: NakshatraId): RashiId {
  const idx = NAKSHATRA_LIST.indexOf(nak);
  if (idx < 0) return 'unspecified';
  return DEFAULT_RASHI_BY_NAKSHATRA[idx];
}

function getNakshatraMeta(nak: NakshatraId): NakshatraMeta | null {
  const idx = NAKSHATRA_LIST.indexOf(nak);
  if (idx < 0) return null;
  return {
    defaultRashi: DEFAULT_RASHI_BY_NAKSHATRA[idx],
    yoni: YONI_GROUP_BY_NAKSHATRA[idx],
    gana: GANA_BY_NAKSHATRA[idx],
    nadi: NADI_BY_NAKSHATRA[idx],
  };
}

const RASHI_VARNA: Record<RashiId, VarnaType> = {
  unspecified: 'vaishya',
  karka: 'brahmin',
  vrishchika: 'brahmin',
  meena: 'brahmin',
  mesha: 'kshatriya',
  simha: 'kshatriya',
  dhanu: 'kshatriya',
  vrishabha: 'vaishya',
  kanya: 'vaishya',
  makara: 'vaishya',
  mithuna: 'shudra',
  tula: 'shudra',
  kumbha: 'shudra',
};

const VARNA_RANK: Record<VarnaType, number> = {
  brahmin: 4,
  kshatriya: 3,
  vaishya: 2,
  shudra: 1,
};

const RASHI_VASHYA: Record<RashiId, VashyaType> = {
  unspecified: 'manava',
  mesha: 'chatushpada',
  vrishabha: 'chatushpada',
  mithuna: 'manava',
  karka: 'jalachara',
  simha: 'vanachara',
  kanya: 'manava',
  tula: 'manava',
  vrishchika: 'keeta',
  dhanu: 'chatushpada',
  makara: 'jalachara',
  kumbha: 'manava',
  meena: 'jalachara',
};

const RASHI_LORD: Record<RashiId, PlanetLord> = {
  unspecified: 'moon',
  mesha: 'mars',
  vrishabha: 'venus',
  mithuna: 'mercury',
  karka: 'moon',
  simha: 'sun',
  kanya: 'mercury',
  tula: 'venus',
  vrishchika: 'mars',
  dhanu: 'jupiter',
  makara: 'saturn',
  kumbha: 'saturn',
  meena: 'jupiter',
};

// Classic 7x7 natural friendship (-1 enemy, 0 neutral, 1 friend)
const PLANET_FRIENDS: Record<PlanetLord, PlanetLord[]> = {
  sun: ['moon', 'mars', 'jupiter'],
  moon: ['sun', 'mercury'],
  mars: ['sun', 'moon', 'jupiter'],
  mercury: ['sun', 'venus'],
  jupiter: ['sun', 'moon', 'mars'],
  venus: ['mercury', 'saturn'],
  saturn: ['mercury', 'venus'],
};

const PLANET_ENEMIES: Record<PlanetLord, PlanetLord[]> = {
  sun: ['venus', 'saturn'],
  moon: [],
  mars: ['mercury'],
  mercury: ['moon'],
  jupiter: ['mercury', 'venus'],
  venus: ['sun', 'moon'],
  saturn: ['sun', 'moon', 'mars'],
};

function getPlanetRelation(a: PlanetLord, b: PlanetLord): 'friend' | 'neutral' | 'enemy' {
  if (a === b) return 'friend';
  if (PLANET_FRIENDS[a].includes(b)) return 'friend';
  if (PLANET_ENEMIES[a].includes(b)) return 'enemy';
  return 'neutral';
}

// Hostile Yoni pairs (score 0); natural mates (4); friendly/same class (2-3)
const YONI_ENEMIES: [number, number][] = [
  [0, 8], // Horse vs Buffalo
  [1, 13], // Elephant vs Lion
  [2, 11], // Sheep vs Monkey
  [3, 12], // Serpent vs Mongoose
  [4, 10], // Dog vs Deer
  [5, 6], // Cat vs Rat
  [7, 9], // Cow vs Tiger
];

function computeYoniScore(y1: number, y2: number): number {
  if (y1 === y2) return 4;
  for (const [a, b] of YONI_ENEMIES) {
    if ((y1 === a && y2 === b) || (y1 === b && y2 === a)) return 0;
  }
  if ((y1 + y2) % 3 === 0) return 3;
  return 2;
}

export interface KootaScore {
  id: 'varna' | 'vashya' | 'tara' | 'yoni' | 'maitri' | 'gana' | 'bhakoot' | 'nadi';
  score: number;
  max: number;
}

export interface AshtakootaResult {
  applicable: boolean;
  reason: 'computed' | 'open' | 'incomplete';
  gunaTotal: number;
  maxGuna: 36;
  percent: number;
  kootas: KootaScore[];
  manglikAlignment: 'aligned' | 'partial' | 'discuss' | 'neutral';
  partnerNakshatra?: NakshatraId;
  partnerRashi?: RashiId;
}

export function computeAshtakoota(
  a?: ProfileCompatibility,
  b?: ProfileCompatibility
): AshtakootaResult {
  if (a?.astroPreference === 'open' || b?.astroPreference === 'open') {
    return {
      applicable: false,
      reason: 'open',
      gunaTotal: 0,
      maxGuna: 36,
      percent: 0,
      kootas: [],
      manglikAlignment: 'neutral',
      partnerNakshatra: b?.nakshatra,
      partnerRashi: b?.rashi,
    };
  }

  const nakA = a?.nakshatra && a.nakshatra !== 'unspecified' ? a.nakshatra : undefined;
  const nakB = b?.nakshatra && b.nakshatra !== 'unspecified' ? b.nakshatra : undefined;

  if (!nakA || !nakB) {
    return {
      applicable: false,
      reason: 'incomplete',
      gunaTotal: 0,
      maxGuna: 36,
      percent: 0,
      kootas: [],
      manglikAlignment: 'neutral',
      partnerNakshatra: nakB,
      partnerRashi: b?.rashi,
    };
  }

  const metaA = getNakshatraMeta(nakA)!;
  const metaB = getNakshatraMeta(nakB)!;
  const idxA = NAKSHATRA_LIST.indexOf(nakA);
  const idxB = NAKSHATRA_LIST.indexOf(nakB);

  const rashiA = a?.rashi && a.rashi !== 'unspecified' ? a.rashi : metaA.defaultRashi;
  const rashiB = b?.rashi && b.rashi !== 'unspecified' ? b.rashi : metaB.defaultRashi;
  const rIdxA = Math.max(0, RASHI_LIST.indexOf(rashiA));
  const rIdxB = Math.max(0, RASHI_LIST.indexOf(rashiB));

  // 1. Varna (1)
  const varnaScore = VARNA_RANK[RASHI_VARNA[rashiA]] >= VARNA_RANK[RASHI_VARNA[rashiB]] ? 1 : 0.5;

  // 2. Vashya (2)
  const vashA = RASHI_VASHYA[rashiA];
  const vashB = RASHI_VASHYA[rashiB];
  const vashyaScore = vashA === vashB ? 2 : vashA === 'manava' || vashB === 'manava' ? 1 : 0.5;

  // 3. Tara (3)
  const distAB = ((idxB - idxA + 27) % 27) + 1;
  const distBA = ((idxA - idxB + 27) % 27) + 1;
  const remAB = distAB % 9;
  const remBA = distBA % 9;
  const badTaras = new Set([3, 5, 7]);
  const taraGoodA = !badTaras.has(remAB);
  const taraGoodB = !badTaras.has(remBA);
  const taraScore = taraGoodA && taraGoodB ? 3 : taraGoodA || taraGoodB ? 1.5 : 0;

  // 4. Yoni (4)
  const yoniScore = computeYoniScore(metaA.yoni, metaB.yoni);

  // 5. Graha Maitri (5)
  const lordA = RASHI_LORD[rashiA];
  const lordB = RASHI_LORD[rashiB];
  const relAB = getPlanetRelation(lordA, lordB);
  const relBA = getPlanetRelation(lordB, lordA);
  let maitriScore = 0;
  if (lordA === lordB) maitriScore = 5;
  else if (relAB === 'friend' && relBA === 'friend') maitriScore = 5;
  else if ((relAB === 'friend' && relBA === 'neutral') || (relBA === 'friend' && relAB === 'neutral')) maitriScore = 4;
  else if (relAB === 'neutral' && relBA === 'neutral') maitriScore = 3;
  else if ((relAB === 'friend' && relBA === 'enemy') || (relBA === 'friend' && relAB === 'enemy')) maitriScore = 1;
  else maitriScore = 0;

  // 6. Gana (6)
  let ganaScore = 0;
  if (metaA.gana === metaB.gana) ganaScore = 6;
  else if (
    (metaA.gana === 'deva' && metaB.gana === 'manushya') ||
    (metaA.gana === 'manushya' && metaB.gana === 'deva')
  ) {
    ganaScore = 5;
  } else if (
    (metaA.gana === 'manushya' && metaB.gana === 'rakshasa') ||
    (metaA.gana === 'rakshasa' && metaB.gana === 'manushya')
  ) {
    ganaScore = 1;
  } else {
    ganaScore = 0.5;
  }

  // 7. Bhakoot (7)
  const rDist = ((rIdxB - rIdxA + 12) % 12) + 1;
  const favorableBhakoot = new Set([1, 3, 4, 7, 10, 11]);
  const bhakootScore = favorableBhakoot.has(rDist) ? 7 : 0;

  // 8. Nadi (8)
  const nadiScore = metaA.nadi !== metaB.nadi ? 8 : 0;

  const kootas: KootaScore[] = [
    { id: 'varna', score: varnaScore, max: 1 },
    { id: 'vashya', score: vashyaScore, max: 2 },
    { id: 'tara', score: taraScore, max: 3 },
    { id: 'yoni', score: yoniScore, max: 4 },
    { id: 'maitri', score: maitriScore, max: 5 },
    { id: 'gana', score: ganaScore, max: 6 },
    { id: 'bhakoot', score: bhakootScore, max: 7 },
    { id: 'nadi', score: nadiScore, max: 8 },
  ];

  const gunaTotal = kootas.reduce((acc, k) => acc + k.score, 0);

  // Manglik parity
  let manglikAlignment: AshtakootaResult['manglikAlignment'] = 'neutral';
  const mA = a?.manglik;
  const mB = b?.manglik;
  if (mA && mB && mA !== 'unsure' && mB !== 'unsure') {
    if (mA === mB) manglikAlignment = 'aligned';
    else if (mA === 'anshik' || mB === 'anshik') manglikAlignment = 'partial';
    else manglikAlignment = 'discuss';
  }

  return {
    applicable: true,
    reason: 'computed',
    gunaTotal: Math.round(gunaTotal * 2) / 2,
    maxGuna: 36,
    percent: Math.round((gunaTotal / 36) * 100),
    kootas,
    manglikAlignment,
    partnerNakshatra: nakB,
    partnerRashi: rashiB,
  };
}

// --- Psychological, Family, and Economic Pair Scoring Matrices ---
export interface HighlightItem {
  key: string;
  pillar: 'astro' | 'psych' | 'family' | 'economic';
  status: 'aligned' | 'discuss';
}

export interface PillarResult {
  applicable: boolean;
  percent: number;
  comparedCount: number;
}

export interface CoupleCompatibilityReport {
  hasViewerComparison: boolean;
  overallPercent: number;
  activePillarCount: number;
  astro: AshtakootaResult;
  psych: PillarResult;
  family: PillarResult;
  economic: PillarResult;
  alignments: HighlightItem[];
  discussEarly: HighlightItem[];
}

function scoreConflict(a: ConflictStyleOption, b: ConflictStyleOption): number {
  if (a === b) return 96;
  if (
    (a === 'calm_dialogue' && b === 'practical_solver') ||
    (b === 'calm_dialogue' && a === 'practical_solver')
  ) {
    return 90;
  }
  if (
    (a === 'calm_dialogue' && b === 'warm_expressive') ||
    (b === 'calm_dialogue' && a === 'warm_expressive')
  ) {
    return 86;
  }
  if (a === 'space_first' || b === 'space_first') {
    return a === 'warm_expressive' || b === 'warm_expressive' ? 60 : 76;
  }
  return 80;
}

function scoreSocial(a: SocialEnergyOption, b: SocialEnergyOption): number {
  if (a === b) return 96;
  if (a === 'balanced_ambivert' || b === 'balanced_ambivert') return 86;
  return 54;
}

function scoreRhythm(a: DailyRhythmOption, b: DailyRhythmOption): number {
  if (a === b) return 95;
  if (a === 'balanced_routine' || b === 'balanced_routine') return 84;
  return 56;
}

function scoreBalance(a: LifeBalanceOption, b: LifeBalanceOption): number {
  if (a === b) return 96;
  if (a === 'work_life_blend' || b === 'work_life_blend') return 86;
  return 58;
}

function scoreLiving(a: LivingSetupOption, b: LivingSetupOption): number {
  if (a === b) return 98;
  if (a === 'separate_nearby' || b === 'separate_nearby') return 82;
  return 44; // Nuclear vs Joint
}

function scoreElders(a: ElderInvolvementOption, b: ElderInvolvementOption): number {
  if (a === b) return 96;
  if (a === 'consultative' || b === 'consultative') return 82;
  return 48; // Independent vs Elder-guided
}

function scoreChildren(a: ChildrenViewOption, b: ChildrenViewOption): number {
  if (a === b) return 98;
  if (
    (a === 'want_soon' && b === 'open_later') ||
    (b === 'want_soon' && a === 'open_later')
  ) {
    return 78;
  }
  return 34; // Child-free vs wants children
}

function scoreRelocation(a: RelocationOption, b: RelocationOption): number {
  if (a === b) return 96;
  if (a === 'open_abroad' || b === 'open_abroad') {
    return a === 'rooted_city' || b === 'rooted_city' ? 50 : 86;
  }
  return 76;
}

function scoreTradition(a: TraditionStyleOption, b: TraditionStyleOption): number {
  if (a === b) return 95;
  if (a === 'festive_modern' || b === 'festive_modern') return 84;
  return 52;
}

function scoreMoney(a: MoneyStyleOption, b: MoneyStyleOption): number {
  if (a === b) return 97;
  if (a === 'balanced_enjoy' || b === 'balanced_enjoy') return 83;
  return 46; // Mindful saver vs lifestyle forward
}

function scoreCareerExp(a: CareerExpectationOption, b: CareerExpectationOption): number {
  if (a === b) return 96;
  if (a === 'flexible_either' || b === 'flexible_either') return 86;
  return 48; // Dual income vs primary provider
}

function scoreAsset(a: AssetPriorityOption, b: AssetPriorityOption): number {
  if (a === b) return 95;
  if (a === 'co_build_pace' || b === 'co_build_pace') return 84;
  return 62;
}

function scoreWedding(a: WeddingOutlookOption, b: WeddingOutlookOption): number {
  if (a === b) return 96;
  if (a === 'moderate_celebration' || b === 'moderate_celebration') return 82;
  return 46; // Simple vs Grand
}

export function countCompletedPillars(comp?: ProfileCompatibility | null): {
  completedPillars: number;
  totalPillars: number;
  filledFields: number;
} {
  if (!comp) return { completedPillars: 0, totalPillars: 4, filledFields: 0 };
  const astroDone =
    comp.astroPreference === 'open' || Boolean(comp.nakshatra && comp.nakshatra !== 'unspecified');
  const psychFields = [comp.conflictStyle, comp.socialEnergy, comp.dailyRhythm, comp.lifeBalance].filter(Boolean);
  const familyFields = [
    comp.livingSetup,
    comp.elderInvolvement,
    comp.childrenView,
    comp.relocationOpenness,
    comp.traditionStyle,
  ].filter(Boolean);
  const econFields = [
    comp.moneyStyle,
    comp.careerExpectation,
    comp.assetPriority,
    comp.weddingOutlook,
  ].filter(Boolean);

  const completedPillars =
    (astroDone ? 1 : 0) +
    (psychFields.length >= 2 ? 1 : 0) +
    (familyFields.length >= 2 ? 1 : 0) +
    (econFields.length >= 2 ? 1 : 0);

  const filledFields =
    (astroDone ? 1 : 0) + psychFields.length + familyFields.length + econFields.length;

  return { completedPillars, totalPillars: 4, filledFields };
}

export function computeCoupleCompatibility(
  myProfile: MarriageProfile | null,
  partner: MarriageProfile
): CoupleCompatibilityReport {
  const a = myProfile?.compatibility;
  const b = partner.compatibility;

  const astro = computeAshtakoota(a, b);
  const alignments: HighlightItem[] = [];
  const discussEarly: HighlightItem[] = [];

  if (!myProfile || !a || !b) {
    return {
      hasViewerComparison: false,
      overallPercent: 0,
      activePillarCount: 0,
      astro,
      psych: { applicable: false, percent: 0, comparedCount: 0 },
      family: { applicable: false, percent: 0, comparedCount: 0 },
      economic: { applicable: false, percent: 0, comparedCount: 0 },
      alignments,
      discussEarly,
    };
  }

  // Psychological Fit
  const psychScores: number[] = [];
  if (a.conflictStyle && b.conflictStyle) {
    const s = scoreConflict(a.conflictStyle, b.conflictStyle);
    psychScores.push(s);
    if (s >= 86) alignments.push({ key: 'alignConflict', pillar: 'psych', status: 'aligned' });
    else if (s <= 65) discussEarly.push({ key: 'discussConflict', pillar: 'psych', status: 'discuss' });
  }
  if (a.socialEnergy && b.socialEnergy) {
    const s = scoreSocial(a.socialEnergy, b.socialEnergy);
    psychScores.push(s);
    if (s >= 86) alignments.push({ key: 'alignSocial', pillar: 'psych', status: 'aligned' });
    else if (s <= 65) discussEarly.push({ key: 'discussSocial', pillar: 'psych', status: 'discuss' });
  }
  if (a.dailyRhythm && b.dailyRhythm) {
    const s = scoreRhythm(a.dailyRhythm, b.dailyRhythm);
    psychScores.push(s);
    if (s <= 65) discussEarly.push({ key: 'discussRhythm', pillar: 'psych', status: 'discuss' });
  }
  if (a.lifeBalance && b.lifeBalance) {
    const s = scoreBalance(a.lifeBalance, b.lifeBalance);
    psychScores.push(s);
    if (s >= 86) alignments.push({ key: 'alignBalance', pillar: 'psych', status: 'aligned' });
  }

  // Family Compatibility
  const familyScores: number[] = [];
  if (a.livingSetup && b.livingSetup) {
    const s = scoreLiving(a.livingSetup, b.livingSetup);
    familyScores.push(s);
    if (s >= 82) alignments.push({ key: 'alignLiving', pillar: 'family', status: 'aligned' });
    else if (s <= 60) discussEarly.push({ key: 'discussLiving', pillar: 'family', status: 'discuss' });
  }
  if (a.elderInvolvement && b.elderInvolvement) {
    const s = scoreElders(a.elderInvolvement, b.elderInvolvement);
    familyScores.push(s);
    if (s <= 60) discussEarly.push({ key: 'discussElders', pillar: 'family', status: 'discuss' });
  }
  if (a.childrenView && b.childrenView) {
    const s = scoreChildren(a.childrenView, b.childrenView);
    familyScores.push(s);
    if (s >= 78) alignments.push({ key: 'alignChildren', pillar: 'family', status: 'aligned' });
    else discussEarly.push({ key: 'discussChildren', pillar: 'family', status: 'discuss' });
  }
  if (a.relocationOpenness && b.relocationOpenness) {
    const s = scoreRelocation(a.relocationOpenness, b.relocationOpenness);
    familyScores.push(s);
    if (s <= 60) discussEarly.push({ key: 'discussRelocation', pillar: 'family', status: 'discuss' });
  }
  if (a.traditionStyle && b.traditionStyle) {
    const s = scoreTradition(a.traditionStyle, b.traditionStyle);
    familyScores.push(s);
    if (s >= 84) alignments.push({ key: 'alignTradition', pillar: 'family', status: 'aligned' });
  }

  // Economic Compatibility
  const econScores: number[] = [];
  if (a.moneyStyle && b.moneyStyle) {
    const s = scoreMoney(a.moneyStyle, b.moneyStyle);
    econScores.push(s);
    if (s >= 83) alignments.push({ key: 'alignMoney', pillar: 'economic', status: 'aligned' });
    else if (s <= 60) discussEarly.push({ key: 'discussMoney', pillar: 'economic', status: 'discuss' });
  }
  if (a.careerExpectation && b.careerExpectation) {
    const s = scoreCareerExp(a.careerExpectation, b.careerExpectation);
    econScores.push(s);
    if (s >= 86) alignments.push({ key: 'alignCareer', pillar: 'economic', status: 'aligned' });
    else if (s <= 60) discussEarly.push({ key: 'discussCareer', pillar: 'economic', status: 'discuss' });
  }
  if (a.assetPriority && b.assetPriority) {
    const s = scoreAsset(a.assetPriority, b.assetPriority);
    econScores.push(s);
  }
  if (a.weddingOutlook && b.weddingOutlook) {
    const s = scoreWedding(a.weddingOutlook, b.weddingOutlook);
    econScores.push(s);
    if (s <= 60) discussEarly.push({ key: 'discussWedding', pillar: 'economic', status: 'discuss' });
  }

  // Astro highlights
  if (astro.applicable) {
    if (astro.gunaTotal >= 24) {
      alignments.unshift({ key: 'alignGunaStrong', pillar: 'astro', status: 'aligned' });
    } else if (astro.gunaTotal < 18) {
      discussEarly.unshift({ key: 'discussGunaLow', pillar: 'astro', status: 'discuss' });
    }
    if (astro.manglikAlignment === 'discuss') {
      discussEarly.push({ key: 'discussManglik', pillar: 'astro', status: 'discuss' });
    } else if (astro.manglikAlignment === 'aligned') {
      alignments.push({ key: 'alignManglik', pillar: 'astro', status: 'aligned' });
    }
  }

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((acc, v) => acc + v, 0) / arr.length) : 0;

  const psych: PillarResult = {
    applicable: psychScores.length > 0,
    percent: avg(psychScores),
    comparedCount: psychScores.length,
  };
  const family: PillarResult = {
    applicable: familyScores.length > 0,
    percent: avg(familyScores),
    comparedCount: familyScores.length,
  };
  const economic: PillarResult = {
    applicable: econScores.length > 0,
    percent: avg(econScores),
    comparedCount: econScores.length,
  };

  const weightedParts: { weight: number; percent: number }[] = [];
  if (astro.applicable) weightedParts.push({ weight: 0.25, percent: astro.percent });
  if (psych.applicable) weightedParts.push({ weight: 0.25, percent: psych.percent });
  if (family.applicable) weightedParts.push({ weight: 0.28, percent: family.percent });
  if (economic.applicable) weightedParts.push({ weight: 0.22, percent: economic.percent });

  const totalWeight = weightedParts.reduce((sum, p) => sum + p.weight, 0);
  const overallPercent =
    totalWeight > 0
      ? Math.round(weightedParts.reduce((sum, p) => sum + p.percent * p.weight, 0) / totalWeight)
      : 0;

  return {
    hasViewerComparison: totalWeight > 0,
    overallPercent,
    activePillarCount: weightedParts.length,
    astro,
    psych,
    family,
    economic,
    alignments: alignments.slice(0, 4),
    discussEarly: discussEarly.slice(0, 4),
  };
}
