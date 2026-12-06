/**
 * Client-side anti-abuse, sliding-window rate limiting, and input/URL sanitization.
 * Works alongside Firestore Security Rules to stop automated bursts, XSS/URL injection,
 * and quota exhaustion without impacting legitimate users.
 */

export type RateLimitAction =
  | 'profile_save'
  | 'interest_send'
  | 'shortlist_toggle'
  | 'auth_attempt'
  | 'photo_upload'
  | 'report_submit';

interface RateLimitRule {
  maxAttempts: number;
  windowMs: number;
  minIntervalMs: number;
  friendlyLabel: string;
}

const RATE_LIMIT_RULES: Record<RateLimitAction, RateLimitRule> = {
  profile_save: {
    maxAttempts: 5,
    windowMs: 60_000,
    minIntervalMs: 4_000,
    friendlyLabel: 'saving your biodata',
  },
  interest_send: {
    maxAttempts: 10,
    windowMs: 10 * 60_000,
    minIntervalMs: 4_000,
    friendlyLabel: 'sending connection requests',
  },
  shortlist_toggle: {
    maxAttempts: 25,
    windowMs: 60_000,
    minIntervalMs: 400,
    friendlyLabel: 'updating your shortlist',
  },
  auth_attempt: {
    maxAttempts: 6,
    windowMs: 2 * 60_000,
    minIntervalMs: 1_500,
    friendlyLabel: 'signing in',
  },
  photo_upload: {
    maxAttempts: 10,
    windowMs: 2 * 60_000,
    minIntervalMs: 1_000,
    friendlyLabel: 'uploading photos',
  },
  report_submit: {
    maxAttempts: 5,
    windowMs: 10 * 60_000,
    minIntervalMs: 15_000,
    friendlyLabel: 'submitting another safety report',
  },
};

const STORAGE_PREFIX = 'shadiya_rl_';
const memoryBuckets = new Map<RateLimitAction, number[]>();

function readTimestamps(action: RateLimitAction): number[] {
  const mem = memoryBuckets.get(action);
  if (mem) return mem;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${action}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
      }
    }
  } catch {
    // Ignore restricted sessionStorage environments
  }
  return [];
}

function writeTimestamps(action: RateLimitAction, timestamps: number[]): void {
  memoryBuckets.set(action, timestamps);
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${action}`, JSON.stringify(timestamps));
  } catch {
    // Ignore storage failures
  }
}

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
  message?: string;
}

/**
 * Checks whether an action is permitted under sliding-window and cooldown limits.
 * Records the timestamp automatically when allowed.
 */
export function consumeRateLimit(action: RateLimitAction): RateLimitCheckResult {
  const rule = RATE_LIMIT_RULES[action];
  const now = Date.now();
  const windowStart = now - rule.windowMs;
  const recent = readTimestamps(action).filter((ts) => ts >= windowStart);

  const lastTs = recent.length > 0 ? recent[recent.length - 1] : 0;
  const sinceLast = now - lastTs;
  if (lastTs > 0 && sinceLast < rule.minIntervalMs) {
    const waitSec = Math.max(1, Math.ceil((rule.minIntervalMs - sinceLast) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: waitSec,
      message: `Please wait ${waitSec}s before ${rule.friendlyLabel} again.`,
    };
  }

  if (recent.length >= rule.maxAttempts) {
    const oldest = recent[0];
    const waitSec = Math.max(1, Math.ceil((oldest + rule.windowMs - now) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: waitSec,
      message: `Too many rapid attempts. Please wait ${waitSec}s before ${rule.friendlyLabel} again.`,
    };
  }

  recent.push(now);
  writeTimestamps(action, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Strips ASCII control chars, null bytes, and HTML tag brackets from plain text inputs
 * while preserving Indian language scripts, punctuation, and whitespace cleanly.
 */
export function sanitizePlainText(input: string | undefined | null, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    // Remove ASCII control characters except newline/tab
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Strip zero-width invisible spoofing characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    // Neutralize angle-bracket HTML tags without harming normal text
    .replace(/<\/?[a-zA-Z!][^>]*>/g, '')
    .trim()
    .slice(0, maxLength);
}

const DATA_IMAGE_REGEX = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const LOCAL_ASSET_REGEX = /^\/src\/assets\/[a-zA-Z0-9_./-]+$/;

/**
 * Strictly allows empty string, bundled local assets, compressed WebP/JPEG/PNG data URIs,
 * or safe public HTTPS URLs (blocks javascript:, data:image/svg+xml, http:, and private/local IPs).
 */
export function isSafePhotoUrl(rawUrl: string | undefined | null): boolean {
  if (typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 90000) return false;
  if (LOCAL_ASSET_REGEX.test(trimmed)) return true;
  if (DATA_IMAGE_REGEX.test(trimmed)) return true;

  if (trimmed.startsWith('https://')) {
    if (/[\s<>"'`]/.test(trimmed)) return false;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password) return false;
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host)
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export function sanitizePhotoUrl(rawUrl: string | undefined | null): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  return isSafePhotoUrl(trimmed) ? trimmed : '';
}

const GOOGLE_AVATAR_REGEX = /^https:\/\/lh3\.googleusercontent\.com\/[^\s<>"'`]+$/;

/**
 * Stricter check used for newly uploaded or changed profile photos:
 * only allows empty string, in-browser compressed images (EXIF-stripped), or Google avatar URLs.
 */
export function isAllowedUploadPhotoUrl(rawUrl: string | undefined | null): boolean {
  if (typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 90000) return false;
  return DATA_IMAGE_REGEX.test(trimmed) || GOOGLE_AVATAR_REGEX.test(trimmed);
}

