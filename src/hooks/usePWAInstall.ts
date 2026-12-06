import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isAppInstalled = false;
let initialized = false;
const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const userAgent = window.navigator.userAgent.toLowerCase();
  return (
    /iphone|ipad|ipod/.test(userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
  );
}

function detectInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function initPWAInstallListener() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  isAppInstalled = detectStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    isAppInstalled = true;
    deferredPrompt = null;
    notifyListeners();
  });

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', (e) => {
      if (e.matches) {
        isAppInstalled = true;
        deferredPrompt = null;
        notifyListeners();
      }
    });
  }
}

// Capture beforeinstallprompt immediately at module load, before React mounts or tabs switch
initPWAInstallListener();

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    initPWAInstallListener();
    const handleUpdate = () => setTick((n) => n + 1);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt || installing) return false;
    const promptEvent = deferredPrompt;
    setInstalling(true);
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        isAppInstalled = true;
        notifyListeners();
        return true;
      }
      notifyListeners();
      return false;
    } catch {
      deferredPrompt = null;
      notifyListeners();
      return false;
    } finally {
      setInstalling(false);
    }
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled: isAppInstalled,
    isIOS: detectIOS(),
    isInIframe: detectInIframe(),
    installing,
    install,
  };
}
