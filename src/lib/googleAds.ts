/**
 * Google Ads conversion measurement for Shubh Lagan.
 * - Base tag (AW-18616054128) runs on live production domains and Tag Assistant test sessions.
 * - Sign-up conversion fires strictly for brand-new Google Sign-In accounts,
 *   deduplicated locally and via a non-PII transaction_id.
 */

export const GOOGLE_ADS_ID = 'AW-18616054128';
export const GOOGLE_ADS_SIGNUP_SEND_TO = 'AW-18616054128/-lAsCMXQnMYdEPDi6axF';

const DEDUP_STORAGE_KEY = 'shubhlagan_gads_signup_uids';
const DEBUG_SESSION_KEY = 'shubhlagan_gads_debug';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function isLiveProductionHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = (window.location.hostname || '').toLowerCase();
  return (
    host === 'shubhlagan.web.app' ||
    host === 'shubhlagan.firebaseapp.com' ||
    /(^|\.)shubhlagan\.(com|in|org|app)$/i.test(host)
  );
}

export function isGoogleAdsDebugMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search || '');
    if (params.get('gads_debug') === '1') {
      try {
        window.sessionStorage.setItem(DEBUG_SESSION_KEY, '1');
      } catch {
        // Ignore restricted storage
      }
      return true;
    }
    return window.sessionStorage.getItem(DEBUG_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function isTagAssistantSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search || '');
    return (
      params.has('gtm_debug') ||
      params.has('gads_debug') ||
      params.has('tag_debug') ||
      isGoogleAdsDebugMode() ||
      (typeof document !== 'undefined' &&
        document.referrer.includes('tagassistant.google.com'))
    );
  } catch {
    return false;
  }
}

export function isGoogleAdsActive(): boolean {
  return isLiveProductionHost() || isTagAssistantSession();
}

function ensureGtagInitialized(): boolean {
  if (typeof window === 'undefined' || !isGoogleAdsActive()) return false;
  try {
    if (typeof window.gtag !== 'function') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('config', GOOGLE_ADS_ID);

      if (
        typeof document !== 'undefined' &&
        !document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}"]`)
      ) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
        document.head.appendChild(script);
      }
    }
    return typeof window.gtag === 'function';
  } catch {
    return false;
  }
}

function readRecordedSignupUids(): string[] {
  try {
    const raw = window.localStorage.getItem(DEDUP_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function recordSignupUid(uid: string): void {
  try {
    const existing = readRecordedSignupUids().filter((id) => id !== uid);
    existing.push(uid);
    window.localStorage.setItem(DEDUP_STORAGE_KEY, JSON.stringify(existing.slice(-20)));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Fires the Google Ads Sign-up conversion event when a brand-new user completes Google Sign-In.
 * Safe against ad blockers, restricted storage, and duplicate sign-ins.
 */
export function trackGoogleAdsSignUpConversion(uid: string, isNewUser: boolean): boolean {
  if (!uid || typeof window === 'undefined') return false;

  const debugMode = isGoogleAdsDebugMode();
  if (!isNewUser && !debugMode) return false;
  if (!isGoogleAdsActive()) return false;

  if (!debugMode && readRecordedSignupUids().includes(uid)) {
    return false;
  }

  if (!ensureGtagInitialized()) return false;

  const transactionId =
    !isNewUser && debugMode ? `debug_${uid}_${Date.now()}` : `signup_${uid}`;

  try {
    window.gtag?.('event', 'conversion', {
      send_to: GOOGLE_ADS_SIGNUP_SEND_TO,
      transaction_id: transactionId,
    });
    if (isNewUser) {
      recordSignupUid(uid);
    }
    return true;
  } catch {
    return false;
  }
}
