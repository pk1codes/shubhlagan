export type GenderOption = 'Bride' | 'Groom';

export type ReligionOption =
  | 'Hindu'
  | 'Muslim'
  | 'Sikh'
  | 'Christian'
  | 'Jain'
  | 'Buddhist'
  | 'Parsi'
  | 'Other';

export type MotherTongueOption =
  | 'Hindi'
  | 'Punjabi'
  | 'Marathi'
  | 'Gujarati'
  | 'Tamil'
  | 'Telugu'
  | 'Kannada'
  | 'Malayalam'
  | 'Bengali'
  | 'Urdu'
  | 'Odia'
  | 'English'
  | 'Other';

export type MaritalStatusOption = 'Never Married' | 'Divorced' | 'Widowed';

export type ManagedByOption = 'Self' | 'Parents' | 'Sibling' | 'Relative';

export type DietOption = 'Vegetarian' | 'Non-Vegetarian' | 'Eggetarian' | 'Jain';

export type AnnualIncomeOption =
  | 'Prefer not to say'
  | 'Homemaker / Studying'
  | 'Under ₹5 LPA'
  | '₹5–10 LPA'
  | '₹10–15 LPA'
  | '₹15–20 LPA'
  | '₹20–25 LPA'
  | '₹25–30 LPA'
  | '₹30–35 LPA'
  | '₹35–40 LPA'
  | '₹40–45 LPA'
  | '₹45–50 LPA'
  | '₹50–55 LPA'
  | '₹55–60 LPA'
  | '₹60–65 LPA'
  | '₹65–70 LPA'
  | '₹70–75 LPA'
  | '₹75–80 LPA'
  | '₹80–85 LPA'
  | '₹85–90 LPA'
  | '₹90–95 LPA'
  | '₹95–100 LPA'
  | '₹1 Cr+'
  | '₹10–20 LPA'
  | '₹20–35 LPA'
  | '₹35–50 LPA'
  | '₹50 LPA+';

export type MarriageIntent =
  | 'Marrying within 6 months'
  | 'Marrying within 1 year'
  | 'Getting to know first';

export type TabId =
  | 'discover'
  | 'connections'
  | 'biodata'
  | 'terms'
  | 'privacy'
  | 'data-security'
  | 'contact';

export type AstroPreference = 'match_horoscope' | 'open';

export type ManglikOption = 'non_manglik' | 'anshik' | 'manglik' | 'unsure';

export type RashiId =
  | 'unspecified'
  | 'mesha'
  | 'vrishabha'
  | 'mithuna'
  | 'karka'
  | 'simha'
  | 'kanya'
  | 'tula'
  | 'vrishchika'
  | 'dhanu'
  | 'makara'
  | 'kumbha'
  | 'meena';

export type NakshatraId =
  | 'unspecified'
  | 'ashwini'
  | 'bharani'
  | 'krittika'
  | 'rohini'
  | 'mrigashira'
  | 'ardra'
  | 'punarvasu'
  | 'pushya'
  | 'ashlesha'
  | 'magha'
  | 'purva_phalguni'
  | 'uttara_phalguni'
  | 'hasta'
  | 'chitra'
  | 'swati'
  | 'vishakha'
  | 'anuradha'
  | 'jyeshtha'
  | 'mula'
  | 'purva_ashadha'
  | 'uttara_ashadha'
  | 'shravana'
  | 'dhanishta'
  | 'shatabhisha'
  | 'purva_bhadrapada'
  | 'uttara_bhadrapada'
  | 'revati';

export type ConflictStyleOption =
  | 'calm_dialogue'
  | 'space_first'
  | 'practical_solver'
  | 'warm_expressive';

export type SocialEnergyOption = 'homebody' | 'balanced_ambivert' | 'social_outgoing';

export type DailyRhythmOption = 'early_mindful' | 'balanced_routine' | 'night_spontaneous';

export type LifeBalanceOption = 'career_duo' | 'work_life_blend' | 'family_first';

export type LivingSetupOption = 'nuclear' | 'joint' | 'separate_nearby';

export type ElderInvolvementOption = 'independent_couple' | 'consultative' | 'elder_guided';

export type ChildrenViewOption = 'want_soon' | 'open_later' | 'prefer_childfree';

export type RelocationOption = 'open_abroad' | 'flexible_india' | 'rooted_city';

export type TraditionStyleOption = 'traditional' | 'festive_modern' | 'secular_minimal';

export type MoneyStyleOption = 'mindful_saver' | 'balanced_enjoy' | 'lifestyle_forward';

export type CareerExpectationOption = 'dual_income' | 'flexible_either' | 'primary_provider';

export type AssetPriorityOption = 'own_home_early' | 'invest_asset_light' | 'co_build_pace';

export type WeddingOutlookOption =
  | 'simple_debt_free'
  | 'moderate_celebration'
  | 'grand_traditional';

export interface ProfileCompatibility {
  astroPreference?: AstroPreference;
  nakshatra?: NakshatraId;
  rashi?: RashiId;
  manglik?: ManglikOption;
  conflictStyle?: ConflictStyleOption;
  socialEnergy?: SocialEnergyOption;
  dailyRhythm?: DailyRhythmOption;
  lifeBalance?: LifeBalanceOption;
  livingSetup?: LivingSetupOption;
  elderInvolvement?: ElderInvolvementOption;
  childrenView?: ChildrenViewOption;
  relocationOpenness?: RelocationOption;
  traditionStyle?: TraditionStyleOption;
  moneyStyle?: MoneyStyleOption;
  careerExpectation?: CareerExpectationOption;
  assetPriority?: AssetPriorityOption;
  weddingOutlook?: WeddingOutlookOption;
}

export interface MarriageProfile {
  uid: string;
  fullName: string;
  gender: GenderOption;
  age: number;
  height: string;
  city: string;
  hometown: string;
  profession: string;
  education: string;
  annualIncome: AnnualIncomeOption;
  religion: ReligionOption;
  motherTongue: MotherTongueOption;
  community: string;
  maritalStatus: MaritalStatusOption;
  managedBy: ManagedByOption;
  diet: DietOption;
  intent: MarriageIntent;
  bio: string;
  photoUrl: string;
  photoUrl2: string;
  whatsappEnabled: boolean;
  isPublished: boolean;
  isVerified: boolean;
  compatibility?: ProfileCompatibility;
  source?: 'member' | 'community';
  /** Client-only public helpline WhatsApp number for curated sample profiles (never written to Firestore) */
  conciergeWhatsapp?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateContact {
  uid: string;
  email: string;
  whatsappNumber: string;
  updatedAt?: unknown;
}

export interface ShortlistItem {
  uid: string;
  targetId: string;
  targetName: string;
  targetSummary: string;
  targetPhotoUrl: string;
  note: string;
  createdAt?: unknown;
}

export type InterestStatus = 'pending' | 'accepted' | 'declined';

export interface InterestRecord {
  id: string;
  fromUid: string;
  toUid: string;
  fromName: string;
  toName: string;
  fromSummary: string;
  toSummary: string;
  introMessage: string;
  fromWhatsapp: string;
  toWhatsapp: string;
  status: InterestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SentIntroRecord {
  uid: string;
  targetId: string;
  targetName: string;
  targetCity: string;
  introMessage: string;
  createdAt?: unknown;
}

export interface ProfileFilters {
  gender: 'All' | GenderOption;
  city: string;
  religion: 'All' | ReligionOption;
  motherTongue: 'All' | MotherTongueOption;
  maritalStatus: 'All' | MaritalStatusOption;
  diet: 'All' | DietOption;
  minAge: number;
  maxAge: number;
  verifiedOnly: boolean;
}

export type ModerationReason =
  | 'inappropriate_photo'
  | 'abusive_text'
  | 'scam_or_money'
  | 'fake_profile'
  | 'harassment';

export interface ModerationState {
  targetId: string;
  reportCount: number;
  flagTier: 0 | 1 | 2;
  appealCount: number;
  quarantinedAt?: unknown;
  locked: boolean;
  lastReason: ModerationReason;
  moderatorNote?: string;
  moderatedByDeveloper?: boolean;
  updatedAt?: unknown;
}

export interface ModerationLogRecord {
  targetId: string;
  targetName: string;
  targetCity: string;
  reason: ModerationReason;
  note: string;
  action: 'kill_switch_pause';
  moderatorUid: string;
  moderatorEmail: string;
  createdAt?: unknown;
}

export interface BlockedUserItem {
  uid: string;
  targetId: string;
  targetName: string;
  createdAt?: unknown;
}
