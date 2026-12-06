import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { sanitizePlainText } from '../lib/security';
import type { InterestRecord } from '../types';
import { usePWAInstall } from './usePWAInstall';

export type AlertPermissionState = NotificationPermission | 'unsupported';

export interface ConnectionAlertToast {
  id: string;
  fromName: string;
  fromSummary: string;
}

type NavigatorWithBadge = {
  setAppBadge?: (contents?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

const MUTED_STORAGE_KEY = 'shubhlagan_alerts_muted';
const DISMISSED_STORAGE_KEY = 'shubhlagan_alerts_prompt_dismissed';

function readPermissionState(): AlertPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function readStoredFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeStoredFlag(key: string, value: boolean) {
  try {
    if (value) {
      window.localStorage.setItem(key, '1');
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access failures in private browsing
  }
}

function timestampToMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null) {
    const maybe = ts as { toMillis?: () => number; seconds?: number };
    if (typeof maybe.toMillis === 'function') return maybe.toMillis();
    if (typeof maybe.seconds === 'number') return maybe.seconds * 1000;
  }
  return 0;
}

export interface UseConnectionNotificationsOptions {
  user: User | null;
  incomingInterests: InterestRecord[];
  incomingLoaded: boolean;
  blockedSet: Set<string>;
  pendingCount: number;
  onOpenConnections: () => void;
}

export function useConnectionNotifications({
  user,
  incomingInterests,
  incomingLoaded,
  blockedSet,
  pendingCount,
  onOpenConnections,
}: UseConnectionNotificationsOptions) {
  const { t, tf, setTitleBadgeCount } = useLanguage();
  const { isInstalled: isStandalonePWA, isIOS } = usePWAInstall();

  const [permission, setPermission] = useState<AlertPermissionState>(() => readPermissionState());
  const [requesting, setRequesting] = useState(false);
  const [alertsMuted, setAlertsMuted] = useState<boolean>(() => readStoredFlag(MUTED_STORAGE_KEY));
  const [promptDismissed, setPromptDismissed] = useState<boolean>(() =>
    readStoredFlag(DISMISSED_STORAGE_KEY)
  );
  const [latestAlert, setLatestAlert] = useState<ConnectionAlertToast | null>(null);

  const initializedUidRef = useRef<string | null>(null);
  const seenPendingIdsRef = useRef<Set<string>>(new Set());

  // Sync browser notification permission state if changed externally in browser site settings
  useEffect(() => {
    const refreshPermission = () => {
      setPermission(readPermissionState());
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshPermission();
      }
    };
    window.addEventListener('focus', refreshPermission);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', refreshPermission);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Keep PWA app icon badge & localized browser tab title badge in sync
  useEffect(() => {
    const effectiveCount = user ? pendingCount : 0;
    setTitleBadgeCount(effectiveCount);

    if (typeof navigator !== 'undefined') {
      const nav = navigator as unknown as NavigatorWithBadge;
      if (effectiveCount > 0 && typeof nav.setAppBadge === 'function') {
        nav.setAppBadge(effectiveCount).catch(() => {});
      } else if (effectiveCount === 0 && typeof nav.clearAppBadge === 'function') {
        nav.clearAppBadge().catch(() => {});
      } else if (effectiveCount === 0 && typeof nav.setAppBadge === 'function') {
        nav.setAppBadge(0).catch(() => {});
      }
    }
  }, [pendingCount, setTitleBadgeCount, user]);

  // Clear unread toast if pendingCount drops to 0
  useEffect(() => {
    if (!user || pendingCount === 0) {
      setLatestAlert(null);
    }
  }, [pendingCount, user]);

  // Diff incoming interests safely: silent baseline on initial load, OS + toast alerts for newly arrived pending items
  useEffect(() => {
    if (!user) {
      initializedUidRef.current = null;
      seenPendingIdsRef.current.clear();
      setLatestAlert(null);
      return;
    }

    if (!incomingLoaded) return;

    const activePending = incomingInterests.filter(
      (item) => item.status === 'pending' && !blockedSet.has(item.fromUid)
    );

    if (initializedUidRef.current !== user.uid) {
      seenPendingIdsRef.current = new Set(activePending.map((item) => item.id));
      initializedUidRef.current = user.uid;
      return;
    }

    const newlyArrived = activePending.filter((item) => !seenPendingIdsRef.current.has(item.id));
    activePending.forEach((item) => seenPendingIdsRef.current.add(item.id));

    if (newlyArrived.length === 0 || alertsMuted) {
      return;
    }

    const sortedNew = [...newlyArrived].sort(
      (a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt)
    );
    const newest = sortedNew[0];
    const safeName = sanitizePlainText(newest.fromName, 60) || 'Member';
    const safeSummary = sanitizePlainText(newest.fromSummary, 100);

    setLatestAlert({
      id: newest.id,
      fromName: safeName,
      fromSummary: safeSummary,
    });

    const currentPerm = readPermissionState();
    setPermission(currentPerm);

    if (currentPerm === 'granted') {
      const brand = t('brandName');
      const title = tf('notifOsTitle', { brand });
      const body = tf('notifOsBody', { name: safeName });
      const options: NotificationOptions = {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `interest-${newest.id}`,
        data: { url: '/?tab=connections', interestId: newest.id },
      };

      const dispatchFallbackNotification = () => {
        try {
          const n = new Notification(title, options);
          n.onclick = () => {
            try {
              window.focus();
            } catch {
              // Ignore focus errors in restricted frames
            }
            onOpenConnections();
            n.close();
          };
        } catch {
          // Ignore browsers blocking direct Notification constructor when SW is preferred
        }
      };

      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => {
            if (reg && typeof reg.showNotification === 'function') {
              return reg.showNotification(title, options);
            }
            dispatchFallbackNotification();
            return undefined;
          })
          .catch(() => {
            dispatchFallbackNotification();
          });
      } else {
        dispatchFallbackNotification();
      }
    }
  }, [alertsMuted, blockedSet, incomingInterests, incomingLoaded, onOpenConnections, t, tf, user]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return false;
    }
    setRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        setAlertsMuted(false);
        writeStoredFlag(MUTED_STORAGE_KEY, false);
        setPromptDismissed(false);
        writeStoredFlag(DISMISSED_STORAGE_KEY, false);
        return true;
      }
      return false;
    } catch {
      setPermission(readPermissionState());
      return false;
    } finally {
      setRequesting(false);
    }
  }, []);

  const toggleMuted = useCallback(() => {
    setAlertsMuted((prev) => {
      const next = !prev;
      writeStoredFlag(MUTED_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const dismissPrompt = useCallback(() => {
    setPromptDismissed(true);
    writeStoredFlag(DISMISSED_STORAGE_KEY, true);
  }, []);

  const dismissLatestAlert = useCallback(() => {
    setLatestAlert(null);
  }, []);

  return {
    permission,
    requesting,
    alertsMuted,
    promptDismissed,
    isStandalonePWA,
    isIOS,
    latestAlert,
    requestPermission,
    toggleMuted,
    dismissPrompt,
    dismissLatestAlert,
  };
}
