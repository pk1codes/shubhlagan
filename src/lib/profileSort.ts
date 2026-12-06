import type {
  AnnualIncomeOption,
  GenderOption,
  MarriageIntent,
  MarriageProfile,
  ModerationState,
  MotherTongueOption,
} from '../types';
import { computeCoupleCompatibility } from './compatibility';

export type SortOption =
  | 'newest'
  | 'recommended'
  | 'salary'
  | 'timeline'
  | 'age_asc'
  | 'age_desc';

export interface SortContext {
  myProfile: MarriageProfile | null;
  preferredLanguage?: MotherTongueOption;
  genderFilter: 'All' | GenderOption;
  flaggedStates: Record<string, ModerationState>;
}

const TIMELINE_RANK: Record<MarriageIntent, number> = {
  'Marrying within 6 months': 3,
  'Marrying within 1 year': 2,
  'Getting to know first': 1,
};

export function getProfileTimestampMs(profile: MarriageProfile): number {
  const raw = profile.updatedAt ?? profile.createdAt;
  if (!raw) return 0;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === 'string') {
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof raw === 'object') {
    const maybeTs = raw as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') {
      return maybeTs.toMillis();
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000;
    }
  }
  return 0;
}

export function getSalaryRank(income: AnnualIncomeOption): number {
  if (!income || income === 'Prefer not to say') return 0;
  if (income === 'Homemaker / Studying') return 1;
  if (income === 'Under ₹5 LPA') return 4;
  if (income === '₹1 Cr+') return 110;
  if (income === '₹50 LPA+') return 55;
  const rangeMatch = income.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (rangeMatch) {
    const low = Number(rangeMatch[1]);
    const high = Number(rangeMatch[2]);
    return (low + high) / 2;
  }
  return 0;
}

export function getTimelineRank(intent: MarriageIntent): number {
  return TIMELINE_RANK[intent] ?? 0;
}

export function getRecommendationScore(
  profile: MarriageProfile,
  ctx: SortContext
): number {
  let score = 0;

  if (profile.isVerified) score += 15;
  if (profile.photoUrl) score += 12;
  if (profile.photoUrl2) score += 4;
  if ((profile.bio || '').trim().length >= 20) score += 8;

  score += getTimelineRank(profile.intent) * 2;

  const { myProfile, preferredLanguage, genderFilter } = ctx;

  if (myProfile) {
    if (genderFilter === 'All' && profile.gender !== myProfile.gender) {
      score += 20;
    }
    if (profile.motherTongue === myProfile.motherTongue) {
      score += 24;
    }
    const myCity = (myProfile.city || '').trim().toLowerCase();
    const myHome = (myProfile.hometown || '').trim().toLowerCase();
    const pCity = (profile.city || '').trim().toLowerCase();
    const pHome = (profile.hometown || '').trim().toLowerCase();
    if (myCity && pCity && pCity === myCity) {
      score += 22;
    } else if (
      (myHome && (pCity === myHome || pHome === myHome)) ||
      (myCity && pHome === myCity)
    ) {
      score += 12;
    }
    if (profile.religion === myProfile.religion) {
      score += 12;
    }
    const ageDiff = Math.abs((profile.age || 27) - (myProfile.age || 27));
    if (ageDiff <= 4) score += 12;
    else if (ageDiff <= 8) score += 6;

    // 4-pillar Deep Compatibility boost (up to +44 points proportional to populated pillars)
    const compat = computeCoupleCompatibility(myProfile, profile);
    if (compat.hasViewerComparison) {
      const confidenceFactor = Math.min(1, compat.activePillarCount / 3);
      score += Math.round((compat.overallPercent / 100) * 44 * confidenceFactor);
    }
  } else if (preferredLanguage && profile.motherTongue === preferredLanguage) {
    score += 14;
  }

  return score;
}

export function sortProfiles(
  profiles: MarriageProfile[],
  sortBy: SortOption,
  ctx: SortContext
): MarriageProfile[] {
  const recCache = new Map<string, number>();
  const timeCache = new Map<string, number>();

  const getRec = (p: MarriageProfile) => {
    let v = recCache.get(p.uid);
    if (v === undefined) {
      v = getRecommendationScore(p, ctx);
      recCache.set(p.uid, v);
    }
    return v;
  };

  const getTime = (p: MarriageProfile) => {
    let v = timeCache.get(p.uid);
    if (v === undefined) {
      v = getProfileTimestampMs(p);
      timeCache.set(p.uid, v);
    }
    return v;
  };

  return [...profiles].sort((a, b) => {
    // 1. Keep real member profiles above curated demo profiles
    const aIsDemo = a.source === 'community' ? 1 : 0;
    const bIsDemo = b.source === 'community' ? 1 : 0;
    if (aIsDemo !== bIsDemo) return aIsDemo - bIsDemo;

    // 2. Keep non-flagged profiles above Tier-1 flagged profiles
    const aFlag = ctx.flaggedStates[a.uid]?.flagTier ?? 0;
    const bFlag = ctx.flaggedStates[b.uid]?.flagTier ?? 0;
    if (aFlag !== bFlag) return aFlag - bFlag;

    // 3. Primary user-selected sort
    switch (sortBy) {
      case 'newest': {
        const timeDiff = getTime(b) - getTime(a);
        if (timeDiff !== 0) return timeDiff;
        return getRec(b) - getRec(a);
      }
      case 'recommended': {
        const recDiff = getRec(b) - getRec(a);
        if (recDiff !== 0) return recDiff;
        return getTime(b) - getTime(a);
      }
      case 'salary': {
        const salDiff = getSalaryRank(b.annualIncome) - getSalaryRank(a.annualIncome);
        if (salDiff !== 0) return salDiff;
        const recDiff = getRec(b) - getRec(a);
        if (recDiff !== 0) return recDiff;
        return getTime(b) - getTime(a);
      }
      case 'timeline': {
        const tlDiff = getTimelineRank(b.intent) - getTimelineRank(a.intent);
        if (tlDiff !== 0) return tlDiff;
        const recDiff = getRec(b) - getRec(a);
        if (recDiff !== 0) return recDiff;
        return getTime(b) - getTime(a);
      }
      case 'age_asc': {
        const ageDiff = (a.age || 0) - (b.age || 0);
        if (ageDiff !== 0) return ageDiff;
        return getRec(b) - getRec(a);
      }
      case 'age_desc': {
        const ageDiff = (b.age || 0) - (a.age || 0);
        if (ageDiff !== 0) return ageDiff;
        return getRec(b) - getRec(a);
      }
      default:
        return 0;
    }
  });
}
