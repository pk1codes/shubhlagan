import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AlertTriangle, ArrowUpDown, BellRing, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { ConnectionsView } from './components/ConnectionsView';
import { ContactView } from './components/ContactView';
import { DataSecurityView } from './components/DataSecurityView';
import { LanguageSwitcherModal } from './components/LanguageSwitcher';
import { LoginConsentModal } from './components/LoginConsentModal';
import { MyBiodataView } from './components/MyBiodataView';
import { MobileBottomBar, TopBar } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrivacyView } from './components/PrivacyView';
import { ProfileCard } from './components/ProfileCard';
import { ProfileDetailSheet } from './components/ProfileDetailSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SafetyReportModal, type SafetyReportTarget } from './components/SafetyReportModal';
import { TermsView } from './components/TermsView';
import { VERIFIED_COMMUNITY_PROFILES } from './data/verifiedProfiles';
import { useConnectionNotifications } from './hooks/useConnectionNotifications';
import { useLanguage } from './i18n/LanguageContext';
import {
  auth,
  clampString,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { sanitizeCompatibility } from './lib/compatibility';
import { trackGoogleAdsSignUpConversion } from './lib/googleAds';
import {
  consumeRateLimit,
  sanitizePhotoUrl,
  sanitizePlainText,
} from './lib/security';
import { sortProfiles, type SortOption } from './lib/profileSort';
import type {
  BlockedUserItem,
  GenderOption,
  InterestRecord,
  MarriageProfile,
  ModerationReason,
  ModerationState,
  ProfileFilters,
  SentIntroRecord,
  ShortlistItem,
  TabId,
} from './types';

const DISCOVER_GENDER_STORAGE_KEY = 'shubhlagan_discover_gender_v1';

function readSavedDiscoverGender(): GenderOption | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DISCOVER_GENDER_STORAGE_KEY);
    if (raw === 'Groom' || raw === 'Bride') {
      return raw;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

function writeSavedDiscoverGender(gender: GenderOption): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DISCOVER_GENDER_STORAGE_KEY, gender);
  } catch {
    // Ignore restricted storage environments
  }
}

function getTabFromLocation(): TabId {
  if (typeof window === 'undefined') return 'discover';
  const queryTab = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
  if (queryTab === 'connections') {
    return 'connections';
  }
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const token = hash || path;
  if (token === '/connections' || token === 'connections') {
    return 'connections';
  }
  if (token === '/privacy' || token === '/privacy-policy' || token === 'privacy' || token === 'privacy-policy') {
    return 'privacy';
  }
  if (token === '/data-security' || token === '/security' || token === 'data-security' || token === 'security') {
    return 'data-security';
  }
  if (token === '/contact' || token === '/contact-us' || token === 'contact' || token === 'contact-us') {
    return 'contact';
  }
  if (token === '/terms' || token === 'terms') {
    return 'terms';
  }
  return 'discover';
}

function getPathForTab(tab: TabId): string {
  switch (tab) {
    case 'privacy':
      return '/privacy';
    case 'data-security':
      return '/data-security';
    case 'contact':
      return '/contact';
    case 'terms':
      return '/terms';
    default:
      return '/';
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTabState] = useState<TabId>(() => getTabFromLocation());

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      const targetPath = getPathForTab(tab);
      const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
      if (currentPath !== targetPath || window.location.hash || window.location.search) {
        try {
          window.history.pushState({}, '', targetPath);
        } catch {
          // Ignore restricted history state updates
        }
      }
      if (tab === 'privacy' || tab === 'data-security' || tab === 'contact' || tab === 'terms') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      setActiveTabState(getTabFromLocation());
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);

    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string } | undefined;
      if (data?.type === 'OPEN_CONNECTIONS') {
        setActiveTab('connections');
      }
    };
    const swContainer = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
    swContainer?.addEventListener?.('message', handleSwMessage);

    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
      swContainer?.removeEventListener?.('message', handleSwMessage);
    };
  }, [setActiveTab]);

  const [memberProfiles, setMemberProfiles] = useState<MarriageProfile[]>([]);
  const [myProfile, setMyProfile] = useState<MarriageProfile | null>(null);
  const [myWhatsapp, setMyWhatsapp] = useState<string>('');
  const [shortlists, setShortlists] = useState<ShortlistItem[]>([]);
  const [incomingInterests, setIncomingInterests] = useState<InterestRecord[]>([]);
  const [incomingLoaded, setIncomingLoaded] = useState(false);
  const [outgoingInterests, setOutgoingInterests] = useState<InterestRecord[]>([]);
  const [sentIntros, setSentIntros] = useState<SentIntroRecord[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserItem[]>([]);
  const [flaggedStates, setFlaggedStates] = useState<Record<string, ModerationState>>({});
  const [myModerationState, setMyModerationState] = useState<ModerationState | null>(null);

  const [selectedProfile, setSelectedProfile] = useState<MarriageProfile | null>(null);
  const [reportTarget, setReportTarget] = useState<SafetyReportTarget | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [authNotice, setAuthNotice] = useState<string>('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const { languageMeta, t, tf, localizeOption } = useLanguage();

  const initialSavedGender = useMemo(() => readSavedDiscoverGender(), []);
  const hasManualGenderRef = useRef<boolean>(initialSavedGender !== null);
  const autoAlignedProfileUidRef = useRef<string | null>(null);

  const [filters, setFilters] = useState<ProfileFilters>({
    gender: initialSavedGender ?? 'Groom',
    city: '',
    religion: 'All',
    motherTongue: 'All',
    maritalStatus: 'All',
    diet: 'All',
    minAge: 21,
    maxAge: 45,
    verifiedOnly: false,
  });

  const handleSelectDiscoverGender = useCallback((gender: GenderOption) => {
    hasManualGenderRef.current = true;
    writeSavedDiscoverGender(gender);
    setFilters((f) => ({ ...f, gender }));
  }, []);

  // Auto-switch once to opposite gender if a member signs in / creates a biodata without ever toggling manually
  useEffect(() => {
    if (!myProfile) return;
    if (hasManualGenderRef.current) return;
    if (autoAlignedProfileUidRef.current === myProfile.uid) return;
    autoAlignedProfileUidRef.current = myProfile.uid;
    const opposite: GenderOption = myProfile.gender === 'Groom' ? 'Bride' : 'Groom';
    setFilters((f) => (f.gender === opposite ? f : { ...f, gender: opposite }));
  }, [myProfile]);

  // 1. Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // 2. Publicly published member profiles listener
  useEffect(() => {
    const profilesPath = 'profiles';
    const q = query(
      collection(db, profilesPath),
      where('isPublished', '==', true),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: MarriageProfile[] = snapshot.docs.map((d) => {
          const raw = d.data() as Partial<MarriageProfile>;
          return {
            ...(raw as MarriageProfile),
            uid: d.id,
            fullName: raw.fullName || '',
            height: raw.height || '',
            city: raw.city || '',
            hometown: raw.hometown || raw.city || '',
            profession: raw.profession || '',
            education: raw.education || '',
            community: raw.community || '',
            bio: raw.bio || '',
            photoUrl: raw.photoUrl || '',
            photoUrl2: raw.photoUrl2 || '',
            source: 'member',
          };
        });
        setMemberProfiles(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, profilesPath);
      }
    );
    return () => unsubscribe();
  }, []);

  // 2b. Public community safety flags listener (flagTier >= 1)
  useEffect(() => {
    const modPath = 'moderation_state';
    const q = query(
      collection(db, modPath),
      where('flagTier', '>=', 1),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Record<string, ModerationState> = {};
        snapshot.docs.forEach((d) => {
          next[d.id] = { ...(d.data() as ModerationState), targetId: d.id };
        });
        setFlaggedStates(next);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, modPath);
      }
    );
    return () => unsubscribe();
  }, []);

  // 3. Authenticated user private & relational listeners
  useEffect(() => {
    if (!authReady || !user) {
      setMyProfile(null);
      setMyWhatsapp('');
      setShortlists([]);
      setIncomingInterests([]);
      setIncomingLoaded(false);
      setOutgoingInterests([]);
      setSentIntros([]);
      setBlockedUsers([]);
      setMyModerationState(null);
      return;
    }
    setIncomingLoaded(false);

    const myProfilePath = `profiles/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'profiles', user.uid),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data() as Partial<MarriageProfile>;
          setMyProfile({
            ...(raw as MarriageProfile),
            uid: snap.id,
            fullName: raw.fullName || '',
            height: raw.height || '',
            city: raw.city || '',
            hometown: raw.hometown || raw.city || '',
            profession: raw.profession || '',
            education: raw.education || '',
            community: raw.community || '',
            bio: raw.bio || '',
            photoUrl: raw.photoUrl || '',
            photoUrl2: raw.photoUrl2 || '',
            source: 'member',
          });
        } else {
          setMyProfile(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, myProfilePath);
      }
    );

    const contactPath = `profiles/${user.uid}/private/contact`;
    const unsubContact = onSnapshot(
      doc(db, 'profiles', user.uid, 'private', 'contact'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as { whatsappNumber?: string };
          setMyWhatsapp(data.whatsappNumber || '');
        } else {
          setMyWhatsapp('');
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, contactPath);
      }
    );

    const shortlistPath = `users/${user.uid}/shortlists`;
    const unsubShortlist = onSnapshot(
      query(collection(db, 'users', user.uid, 'shortlists'), where('uid', '==', user.uid), limit(100)),
      (snap) => {
        setShortlists(snap.docs.map((d) => d.data() as ShortlistItem));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, shortlistPath);
      }
    );

    const sentIntrosPath = `users/${user.uid}/sent_intros`;
    const unsubSentIntros = onSnapshot(
      query(collection(db, 'users', user.uid, 'sent_intros'), where('uid', '==', user.uid), limit(100)),
      (snap) => {
        setSentIntros(snap.docs.map((d) => d.data() as SentIntroRecord));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, sentIntrosPath);
      }
    );

    const interestsPath = 'interests';
    const unsubIncoming = onSnapshot(
      query(collection(db, 'interests'), where('toUid', '==', user.uid), limit(100)),
      (snap) => {
        setIncomingInterests(
          snap.docs.map((d) => ({ ...(d.data() as Omit<InterestRecord, 'id'>), id: d.id }))
        );
        setIncomingLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, interestsPath);
      }
    );

    const unsubOutgoing = onSnapshot(
      query(collection(db, 'interests'), where('fromUid', '==', user.uid), limit(100)),
      (snap) => {
        setOutgoingInterests(
          snap.docs.map((d) => ({ ...(d.data() as Omit<InterestRecord, 'id'>), id: d.id }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, interestsPath);
      }
    );

    const blockedPath = `users/${user.uid}/blocked`;
    const unsubBlocked = onSnapshot(
      query(collection(db, 'users', user.uid, 'blocked'), where('uid', '==', user.uid), limit(100)),
      (snap) => {
        setBlockedUsers(snap.docs.map((d) => d.data() as BlockedUserItem));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, blockedPath);
      }
    );

    const myModPath = `moderation_state/${user.uid}`;
    const unsubMyMod = onSnapshot(
      doc(db, 'moderation_state', user.uid),
      (snap) => {
        if (snap.exists()) {
          setMyModerationState({ ...(snap.data() as ModerationState), targetId: snap.id });
        } else {
          setMyModerationState(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, myModPath);
      }
    );

    return () => {
      unsubProfile();
      unsubContact();
      unsubShortlist();
      unsubSentIntros();
      unsubIncoming();
      unsubOutgoing();
      unsubBlocked();
      unsubMyMod();
    };
  }, [authReady, user]);

  const blockedSet = useMemo(() => new Set(blockedUsers.map((b) => b.targetId)), [blockedUsers]);

  // Combine real member profiles + curated verified community profiles
  const allProfiles = useMemo(() => {
    const memberIds = new Set(memberProfiles.map((p) => p.uid));
    const curated = VERIFIED_COMMUNITY_PROFILES.filter((p) => !memberIds.has(p.uid));
    return [...memberProfiles, ...curated];
  }, [memberProfiles]);

  const filteredProfiles = useMemo(() => {
    const cityNeedle = (filters.city || '').trim().toLowerCase();
    const filtered = allProfiles.filter((p) => {
      if (blockedSet.has(p.uid)) return false;
      if (p.uid !== user?.uid && (flaggedStates[p.uid]?.flagTier ?? 0) >= 2) return false;
      if (p.gender !== filters.gender) return false;
      if (filters.religion !== 'All' && p.religion !== filters.religion) return false;
      if (filters.motherTongue !== 'All' && p.motherTongue !== filters.motherTongue) return false;
      if (filters.maritalStatus !== 'All' && p.maritalStatus !== filters.maritalStatus) return false;
      if (filters.diet !== 'All' && p.diet !== filters.diet) return false;
      if (filters.verifiedOnly && !p.isVerified) return false;
      if (p.age < filters.minAge || p.age > filters.maxAge) return false;
      if (cityNeedle) {
        const hay = `${p.city} ${p.hometown} ${p.profession} ${p.religion} ${p.motherTongue} ${p.community} ${p.fullName}`.toLowerCase();
        if (!hay.includes(cityNeedle)) return false;
      }
      return true;
    });

    return sortProfiles(filtered, sortBy, {
      myProfile,
      preferredLanguage: languageMeta.motherTongueMatch,
      genderFilter: filters.gender,
      flaggedStates,
    });
  }, [
    allProfiles,
    blockedSet,
    filters,
    flaggedStates,
    languageMeta.motherTongueMatch,
    myProfile,
    sortBy,
    user?.uid,
  ]);

  const shortlistSet = useMemo(() => new Set(shortlists.map((s) => s.targetId)), [shortlists]);

  const interestByPartner = useMemo(() => {
    const map = new Map<string, InterestRecord>();
    if (!user) return map;
    for (const item of [...incomingInterests, ...outgoingInterests]) {
      const partnerId = item.fromUid === user.uid ? item.toUid : item.fromUid;
      map.set(partnerId, item);
    }
    return map;
  }, [incomingInterests, outgoingInterests, user]);

  const pendingIncomingCount = useMemo(
    () => incomingInterests.filter((i) => i.status === 'pending' && !blockedSet.has(i.fromUid)).length,
    [blockedSet, incomingInterests]
  );

  const openConnectionsTab = useCallback(() => {
    setActiveTab('connections');
  }, [setActiveTab]);

  const connectionAlerts = useConnectionNotifications({
    user,
    incomingInterests,
    incomingLoaded,
    blockedSet,
    pendingCount: pendingIncomingCount,
    onOpenConnections: openConnectionsTab,
  });

  const alertCardProps = useMemo(
    () => ({
      permission: connectionAlerts.permission,
      requesting: connectionAlerts.requesting,
      alertsMuted: connectionAlerts.alertsMuted,
      promptDismissed: connectionAlerts.promptDismissed,
      isStandalonePWA: connectionAlerts.isStandalonePWA,
      isIOS: connectionAlerts.isIOS,
      onEnable: connectionAlerts.requestPermission,
      onToggleMute: connectionAlerts.toggleMuted,
      onDismiss: connectionAlerts.dismissPrompt,
    }),
    [connectionAlerts]
  );

  // Actions
  const handleSignIn = () => {
    setAuthNotice('');
    setShowLoginModal(true);
  };

  const executeGoogleSignIn = async () => {
    setShowLoginModal(false);
    setAuthNotice('');
    const limitCheck = consumeRateLimit('auth_attempt');
    if (!limitCheck.allowed) {
      setAuthNotice(limitCheck.message || t('authTooManyAttempts'));
      return;
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const isNewUser = Boolean(getAdditionalUserInfo(credential)?.isNewUser);
      trackGoogleAdsSignUpConversion(credential.user.uid, isNewUser);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice(t('authPopupCancelled'));
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleToggleShortlist = async (target: MarriageProfile) => {
    if (!user) {
      handleSignIn();
      return;
    }
    if (target.uid === user.uid) return;
    const limitCheck = consumeRateLimit('shortlist_toggle');
    if (!limitCheck.allowed) {
      setAuthNotice(limitCheck.message || 'Please slow down a little before saving more profiles.');
      return;
    }
    const path = `users/${user.uid}/shortlists/${target.uid}`;
    try {
      if (shortlistSet.has(target.uid)) {
        await deleteDoc(doc(db, 'users', user.uid, 'shortlists', target.uid));
      } else {
        await setDoc(doc(db, 'users', user.uid, 'shortlists', target.uid), {
          uid: user.uid,
          targetId: target.uid,
          targetName: sanitizePlainText(target.fullName, 60),
          targetSummary: sanitizePlainText(`${target.age} yrs · ${target.city} · ${target.profession}`, 140),
          targetPhotoUrl: sanitizePhotoUrl(target.photoUrl),
          note: '',
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRemoveShortlist = async (targetId: string) => {
    if (!user) return;
    const path = `users/${user.uid}/shortlists/${targetId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'shortlists', targetId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSaveProfile = async (
    profileData: Omit<
      MarriageProfile,
      'uid' | 'isVerified' | 'source' | 'conciergeWhatsapp' | 'createdAt' | 'updatedAt'
    >,
    whatsappNumber: string
  ) => {
    if (!user) return;
    const limitCheck = consumeRateLimit('profile_save');
    if (!limitCheck.allowed) {
      throw new Error(limitCheck.message || 'Please wait a few seconds before saving again.');
    }

    const cleanCompatibility = sanitizeCompatibility(profileData.compatibility);
    const { compatibility: _ignoredCompat, ...baseProfileData } = profileData;

    const cleanProfileData = {
      ...baseProfileData,
      fullName: sanitizePlainText(profileData.fullName, 60),
      height: sanitizePlainText(profileData.height, 16),
      city: sanitizePlainText(profileData.city, 50),
      hometown: sanitizePlainText(profileData.hometown, 50),
      profession: sanitizePlainText(profileData.profession, 80),
      education: sanitizePlainText(profileData.education, 80),
      community: sanitizePlainText(profileData.community, 60),
      bio: sanitizePlainText(profileData.bio, 400),
      photoUrl: sanitizePhotoUrl(profileData.photoUrl),
      photoUrl2: sanitizePhotoUrl(profileData.photoUrl2),
      ...(cleanCompatibility ? { compatibility: cleanCompatibility } : {}),
    };

    const ALLOWED_PROFILE_DOC_KEYS = new Set([
      'uid', 'fullName', 'gender', 'age', 'height', 'city', 'hometown',
      'profession', 'education', 'annualIncome', 'religion', 'motherTongue',
      'community', 'maritalStatus', 'managedBy', 'diet', 'intent', 'bio',
      'photoUrl', 'photoUrl2', 'whatsappEnabled', 'isPublished', 'isVerified',
      'compatibility', 'createdAt', 'updatedAt',
    ]);
    const ALLOWED_CONTACT_DOC_KEYS = new Set(['uid', 'email', 'whatsappNumber', 'updatedAt']);
    const isFirestoreTimestamp = (val: unknown): boolean =>
      Boolean(
        val &&
          typeof val === 'object' &&
          ('seconds' in (val as Record<string, unknown>) ||
            typeof (val as { toMillis?: unknown }).toMillis === 'function')
      );

    const profileRef = doc(db, 'profiles', user.uid);
    const contactRef = doc(db, 'profiles', user.uid, 'private', 'contact');

    const [profileSnap, contactSnap] = await Promise.all([
      getDoc(profileRef),
      getDoc(contactRef),
    ]);

    let profileExistsClean = false;
    let legacyResetReason = 'none';
    if (profileSnap.exists()) {
      const raw = profileSnap.data() as Record<string, unknown>;
      const unknownKeys = Object.keys(raw).filter((k) => !ALLOWED_PROFILE_DOC_KEYS.has(k));
      const validTimestamps = isFirestoreTimestamp(raw.createdAt) && isFirestoreTimestamp(raw.updatedAt);
      const validUid = raw.uid === user.uid;
      if (unknownKeys.length > 0 || !validTimestamps || !validUid) {
        legacyResetReason = `profile(unknown=${unknownKeys.join('|') || 'none'},ts=${validTimestamps},uid=${validUid})`;
        await deleteDoc(profileRef);
      } else {
        profileExistsClean = true;
      }
    }

    const cleanEmail = clampString(user.email || '', 120);
    let contactNeedsWrite = true;
    if (contactSnap.exists()) {
      const rawContact = contactSnap.data() as Record<string, unknown>;
      const unknownContactKeys = Object.keys(rawContact).filter((k) => !ALLOWED_CONTACT_DOC_KEYS.has(k));
      const validContactTs = isFirestoreTimestamp(rawContact.updatedAt);
      const validContactUid = rawContact.uid === user.uid;
      if (unknownContactKeys.length > 0 || !validContactTs || !validContactUid) {
        legacyResetReason += `;contact(unknown=${unknownContactKeys.join('|') || 'none'},ts=${validContactTs},uid=${validContactUid})`;
        await deleteDoc(contactRef);
      } else if (
        rawContact.email === cleanEmail &&
        rawContact.whatsappNumber === whatsappNumber
      ) {
        contactNeedsWrite = false;
      }
    }

    try {
      if (profileExistsClean) {
        await updateDoc(profileRef, {
          ...cleanProfileData,
          isVerified: !!user.emailVerified,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(profileRef, {
          uid: user.uid,
          ...cleanProfileData,
          isVerified: !!user.emailVerified,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      const baseMsg = error instanceof Error ? error.message : String(error);
      const diag = `target=profile;mode=${profileExistsClean ? 'update' : 'create'};compat=${Object.keys(cleanCompatibility || {}).join(',') || 'none'};p1=${cleanProfileData.photoUrl.slice(0, 24)}(${cleanProfileData.photoUrl.length});p2=${cleanProfileData.photoUrl2.slice(0, 24)}(${cleanProfileData.photoUrl2.length});lens=${cleanProfileData.fullName.length}/${cleanProfileData.height.length}/${cleanProfileData.city.length}/${cleanProfileData.hometown.length}/${cleanProfileData.profession.length}/${cleanProfileData.education.length}/${cleanProfileData.community.length}/${cleanProfileData.bio.length};age=${cleanProfileData.age};waOk=${/^\+?[1-9][0-9]{7,18}$/.test(whatsappNumber)};reset=${legacyResetReason}`;
      handleFirestoreError(new Error(`${baseMsg} [${diag}]`), OperationType.WRITE, `profiles/${user.uid}`);
    }

    if (contactNeedsWrite) {
      try {
        await setDoc(contactRef, {
          uid: user.uid,
          email: cleanEmail,
          whatsappNumber,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        const baseMsg = error instanceof Error ? error.message : String(error);
        const diag = `target=contact;waOk=${/^\+?[1-9][0-9]{7,18}$/.test(whatsappNumber)};reset=${legacyResetReason}`;
        handleFirestoreError(new Error(`${baseMsg} [${diag}]`), OperationType.WRITE, `profiles/${user.uid}/private/contact`);
      }
    }
  };

  const handleSendInterest = async (target: MarriageProfile, introMessage: string) => {
    if (!user) return;
    if ((myModerationState?.flagTier ?? 0) >= 2) {
      throw new Error('Your profile is temporarily paused from Discover, so sending new connection requests is disabled.');
    }
    const limitCheck = consumeRateLimit('interest_send');
    if (!limitCheck.allowed) {
      throw new Error(limitCheck.message || 'Please wait before sending another connection request.');
    }
    const interestId = `${user.uid}_${target.uid}`;
    const path = `interests/${interestId}`;
    const fromName = sanitizePlainText(myProfile?.fullName || user.displayName || 'Verified Member', 60);
    const fromSummary = myProfile
      ? `${myProfile.age} yrs · ${myProfile.city} · ${myProfile.profession}`
      : `Verified ${t('brandName')} Member`;
    const toSummary = `${target.age} yrs · ${target.city} · ${target.profession}`;

    try {
      await setDoc(doc(db, 'interests', interestId), {
        fromUid: user.uid,
        toUid: target.uid,
        fromName: clampString(fromName, 60),
        toName: sanitizePlainText(target.fullName, 60),
        fromSummary: sanitizePlainText(fromSummary, 140),
        toSummary: sanitizePlainText(toSummary, 140),
        introMessage: sanitizePlainText(introMessage, 300),
        fromWhatsapp: clampString(myWhatsapp, 20),
        toWhatsapp: '',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleAcceptInterest = async (interest: InterestRecord) => {
    if (!user || !myWhatsapp) return;
    const path = `interests/${interest.id}`;
    try {
      await updateDoc(doc(db, 'interests', interest.id), {
        status: 'accepted',
        toWhatsapp: clampString(myWhatsapp, 20),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeclineInterest = async (interest: InterestRecord) => {
    if (!user) return;
    const path = `interests/${interest.id}`;
    try {
      await updateDoc(doc(db, 'interests', interest.id), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleLogCommunityIntro = async (target: MarriageProfile, introMessage: string) => {
    if (!user || target.uid === user.uid) return;
    const path = `users/${user.uid}/sent_intros/${target.uid}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'sent_intros', target.uid), {
        uid: user.uid,
        targetId: target.uid,
        targetName: sanitizePlainText(target.fullName, 60),
        targetCity: sanitizePlainText(target.city, 50),
        introMessage: sanitizePlainText(introMessage, 300),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleBlockUser = async (targetId: string, targetName: string) => {
    if (!user || targetId === user.uid) return;
    const path = `users/${user.uid}/blocked/${targetId}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'blocked', targetId), {
        uid: user.uid,
        targetId,
        targetName: sanitizePlainText(targetName, 60) || 'Member',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleUnblockUser = async (targetId: string) => {
    if (!user) return;
    const path = `users/${user.uid}/blocked/${targetId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'blocked', targetId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleReportProfile = async (
    targetId: string,
    targetName: string,
    reason: ModerationReason,
    alsoBlock: boolean
  ) => {
    if (!user || targetId === user.uid) return;
    const rateCheck = consumeRateLimit('report_submit');
    if (!rateCheck.allowed) {
      throw new Error(rateCheck.message || 'Please wait before submitting another safety report.');
    }

    const flagRef = doc(db, 'moderation_state', targetId, 'flags', user.uid);
    const modRef = doc(db, 'moderation_state', targetId);

    const [flagSnap, modSnap] = await Promise.all([getDoc(flagRef), getDoc(modRef)]);
    if (flagSnap.exists()) {
      throw new Error('You have already submitted a confidential safety flag for this profile.');
    }

    const batch = writeBatch(db);
    batch.set(flagRef, {
      targetId,
      reporterId: user.uid,
      reason,
      createdAt: serverTimestamp(),
    });

    if (!modSnap.exists()) {
      batch.set(modRef, {
        targetId,
        reportCount: 1,
        flagTier: 0,
        appealCount: 0,
        quarantinedAt: serverTimestamp(),
        locked: false,
        lastReason: reason,
        updatedAt: serverTimestamp(),
      });
    } else {
      const current = modSnap.data() as ModerationState;
      const nextCount = (current.reportCount || 0) + 1;
      const appealCount = current.appealCount || 0;
      const nextTier: 0 | 1 | 2 =
        appealCount >= 1
          ? nextCount >= 8
            ? 2
            : 1
          : nextCount >= 4
          ? 2
          : nextCount >= 2
          ? 1
          : 0;
      const nextLocked = Boolean(current.locked) || (appealCount >= 1 && nextCount >= 8);
      const shouldStampQuarantine = (current.flagTier ?? 0) < 2 && nextTier === 2;

      batch.update(modRef, {
        reportCount: nextCount,
        flagTier: nextTier,
        locked: nextLocked,
        quarantinedAt: shouldStampQuarantine ? serverTimestamp() : current.quarantinedAt,
        lastReason: reason,
        updatedAt: serverTimestamp(),
      });
    }

    if (alsoBlock) {
      batch.set(doc(db, 'users', user.uid, 'blocked', targetId), {
        uid: user.uid,
        targetId,
        targetName: sanitizePlainText(targetName, 60) || 'Member',
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `moderation_state/${targetId}`);
    }
  };

  const DEVELOPER_MODERATOR_EMAIL = 'punam.kapoor@gmail.com';
  const isDeveloperModerator = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === DEVELOPER_MODERATOR_EMAIL
  );

  const handleAppealRepublish = async () => {
    if (!user || !myModerationState) return;
    const path = `moderation_state/${user.uid}`;
    try {
      await updateDoc(doc(db, 'moderation_state', user.uid), {
        appealCount: 1,
        flagTier: 0,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeveloperKillSwitch = async (
    target: MarriageProfile,
    reason: ModerationReason,
    note: string
  ) => {
    if (!user || !isDeveloperModerator || target.source === 'community' || target.uid === user.uid) {
      return;
    }

    const cleanNote = sanitizePlainText(note, 240);
    const modRef = doc(db, 'moderation_state', target.uid);
    const existingSnap = await getDoc(modRef);
    const batch = writeBatch(db);

    if (existingSnap.exists()) {
      const existingState = existingSnap.data() as ModerationState;
      const appealCount = existingState.appealCount || 0;
      batch.update(modRef, {
        reportCount: existingState.reportCount,
        flagTier: 2,
        locked: appealCount >= 1,
        quarantinedAt: serverTimestamp(),
        lastReason: reason,
        moderatorNote: cleanNote,
        moderatedByDeveloper: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(modRef, {
        targetId: target.uid,
        reportCount: 1,
        flagTier: 2,
        appealCount: 0,
        quarantinedAt: serverTimestamp(),
        locked: false,
        lastReason: reason,
        moderatorNote: cleanNote,
        moderatedByDeveloper: true,
        updatedAt: serverTimestamp(),
      });
    }

    const logRef = doc(collection(db, 'moderation_logs'));
    batch.set(logRef, {
      targetId: target.uid,
      targetName: sanitizePlainText(target.fullName, 60) || 'Member',
      targetCity: sanitizePlainText(target.city, 50),
      reason,
      note: cleanNote,
      action: 'kill_switch_pause',
      moderatorUid: user.uid,
      moderatorEmail: DEVELOPER_MODERATOR_EMAIL,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      setSelectedProfile(null);
      setAuthNotice(tf('devStopSuccess', { name: target.fullName }));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `moderation_state/${target.uid}`);
    }
  };

  const myPausedNotice = useMemo(() => {
    if (!user || myModerationState?.flagTier !== 2) return null;
    const reasonText = (() => {
      switch (myModerationState.lastReason) {
        case 'inappropriate_photo':
          return t('modCatPhoto');
        case 'abusive_text':
          return t('modCatText');
        case 'scam_or_money':
          return t('modCatScam');
        case 'fake_profile':
          return t('modCatFake');
        case 'harassment':
          return t('modCatHarass');
        default:
          return t('modCatDefault');
      }
    })();

    const q = myModerationState.quarantinedAt as { toMillis?: () => number; seconds?: number } | undefined;
    const quarantinedMs =
      typeof q?.toMillis === 'function'
        ? q.toMillis()
        : typeof q?.seconds === 'number'
        ? q.seconds * 1000
        : 0;
    const cooldownHours = quarantinedMs
      ? Math.max(0, Math.ceil((quarantinedMs + 24 * 60 * 60 * 1000 - Date.now()) / (60 * 60 * 1000)))
      : 24;
    const canAppealNow =
      myModerationState.appealCount === 0 &&
      !myModerationState.locked &&
      quarantinedMs > 0 &&
      Date.now() >= quarantinedMs + 24 * 60 * 60 * 1000;

    return {
      reasonText,
      cooldownHours,
      canAppealNow,
      locked: Boolean(myModerationState.locked),
      note: myModerationState.moderatorNote?.trim() || '',
    };
  }, [myModerationState, t, user]);

  return (
    <div className="min-h-screen bg-[#FBFBFD] text-[#1D1D1F] flex flex-col pb-20 md:pb-12">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        pendingCount={pendingIncomingCount}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenLanguage={() => setShowLanguageModal(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6">
        {authNotice && (
          <div className="mt-4 rounded-2xl bg-[#C81E4A]/10 border border-[#C81E4A]/20 px-4 py-3 text-xs font-medium text-[#C81E4A] flex items-center justify-between gap-4">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice('')}
              className="underline cursor-pointer"
            >
              {t('dismissBtn')}
            </button>
          </div>
        )}

        {myPausedNotice && activeTab !== 'biodata' && (
          <div className="mt-4 rounded-2xl bg-[#FFF8F6] border border-[#C81E4A]/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 text-[#C81E4A] shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-semibold text-[#1D1D1F]">{t('pausedTitle')}</p>
                <p className="text-xs text-[#424245] leading-relaxed">
                  {myPausedNotice.locked
                    ? t('pausedLockedDesc')
                    : myPausedNotice.canAppealNow
                    ? tf('modPausedBannerReady', { reason: myPausedNotice.reasonText })
                    : tf('modPausedBannerCooldown', {
                        reason: myPausedNotice.reasonText,
                        hours: myPausedNotice.cooldownHours,
                      })}
                </p>
                {myPausedNotice.note && (
                  <p className="text-xs text-[#1D1D1F]">
                    <span className="font-semibold text-[#C81E4A]">
                      {t('modPausedModeratorNotePrefix')}{' '}
                    </span>
                    {myPausedNotice.note}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('biodata')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
            >
              {t('modPausedBannerBtn')}
            </button>
          </div>
        )}

        {activeTab === 'discover' && (
          <div className="py-5 sm:py-7 space-y-5">
            {/* Minimalist Filter & Action Header */}
            <section aria-label="Filter matches" className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
                {/* Quiet Conversational Prompt + Grooms / Brides Segmented Control */}
                <div className="space-y-1.5">
                  <h1
                    id="discover-gender-heading"
                    className="text-[13px] sm:text-sm font-medium text-[#6E6E73] tracking-tight text-balance"
                  >
                    {t('discoverTitle')}
                  </h1>
                  <div
                    role="group"
                    aria-labelledby="discover-gender-heading"
                    className="inline-flex items-center p-1 rounded-xl bg-[#F2F2F7]"
                  >
                    {(['Groom', 'Bride'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={filters.gender === g}
                        onClick={() => handleSelectDiscoverGender(g)}
                        className={`min-h-[38px] px-4 sm:px-5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                          filters.gender === g
                            ? 'bg-white text-[#1D1D1F] shadow-sm'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {g === 'Bride' ? t('brides') : t('grooms')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <PWAInstallButton variant="compact" />
                  <button
                    type="button"
                    onClick={() => setActiveTab('biodata')}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C81E4A] text-white text-xs font-medium hover:bg-[#AE1940] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                  >
                    {myProfile ? t('myBiodataBtn') : t('createMyBiodata')}
                  </button>
                </div>
              </div>

              {/* Search + Filter Toggle + Sort */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <div className="relative basis-full sm:basis-auto sm:flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={filters.city}
                    onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                    placeholder={t('searchPlaceholder')}
                    aria-label={t('searchPlaceholder')}
                    className="w-full min-h-[44px] rounded-xl border border-black/10 bg-white pl-10 pr-4 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowMoreFilters((v) => !v)}
                  aria-expanded={showMoreFilters}
                  className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showMoreFilters
                      ? 'border-[#1D1D1F] bg-[#1D1D1F] text-white'
                      : 'border-black/10 bg-white text-[#1D1D1F] hover:bg-[#F2F2F7]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {t('filtersBtn')}
                </button>
                <div className="relative inline-flex items-center shrink-0">
                  <ArrowUpDown
                    className="w-3.5 h-3.5 text-[#6E6E73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    aria-label={t('sortMatchesAria')}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none min-h-[44px] rounded-xl border border-black/10 bg-white hover:bg-[#F2F2F7] pl-8 pr-7 text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A] whitespace-nowrap"
                  >
                    <option value="newest">{t('sortNewest')}</option>
                    <option value="recommended">{t('sortRecommended')}</option>
                    <option value="salary">{t('sortSalary')}</option>
                    <option value="timeline">{t('sortTimeline')}</option>
                    <option value="age_asc">{t('sortAgeYoungest')}</option>
                    <option value="age_desc">{t('sortAgeEldest')}</option>
                  </select>
                  <ChevronDown
                    className="w-3.5 h-3.5 text-[#6E6E73] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {showMoreFilters && (
                <div className="bg-white rounded-2xl border border-black/[0.06] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-center">
                  <div className="flex items-center gap-2 text-xs text-[#424245]">
                    <label htmlFor="min-age" className="font-medium shrink-0">
                      {t('ageLabel')}
                    </label>
                    <select
                      id="min-age"
                      aria-label="Minimum age"
                      value={filters.minAge}
                      onChange={(e) => {
                        const nextMin = Number(e.target.value);
                        setFilters((f) => ({
                          ...f,
                          minAge: nextMin,
                          maxAge: Math.max(nextMin, f.maxAge),
                        }));
                      }}
                      className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2 text-xs text-[#1D1D1F] tabular-nums"
                    >
                      {Array.from({ length: 50 }, (_, idx) => 21 + idx).map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                    <span>–</span>
                    <select
                      aria-label="Maximum age"
                      value={filters.maxAge}
                      onChange={(e) => {
                        const nextMax = Number(e.target.value);
                        setFilters((f) => ({
                          ...f,
                          maxAge: nextMax,
                          minAge: Math.min(f.minAge, nextMax),
                        }));
                      }}
                      className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2 text-xs text-[#1D1D1F] tabular-nums"
                    >
                      {Array.from({ length: 50 }, (_, idx) => 21 + idx).map((a) => (
                        <option key={a} value={a} disabled={a < filters.minAge}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  <select
                    aria-label={t('labelReligion')}
                    value={filters.religion}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        religion: e.target.value as ProfileFilters['religion'],
                      }))
                    }
                    className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2.5 text-xs text-[#1D1D1F]"
                  >
                    <option value="All">{t('allReligions')}</option>
                    {['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'Parsi', 'Other'].map((r) => (
                      <option key={r} value={r}>
                        {localizeOption(r)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={t('labelMotherTongue')}
                    value={filters.motherTongue}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        motherTongue: e.target.value as ProfileFilters['motherTongue'],
                      }))
                    }
                    className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2.5 text-xs text-[#1D1D1F]"
                  >
                    <option value="All">{t('allLanguages')}</option>
                    {['Hindi', 'Punjabi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Urdu', 'Odia', 'English', 'Other'].map((l) => (
                      <option key={l} value={l}>
                        {localizeOption(l)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={t('maritalStatus')}
                    value={filters.maritalStatus}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        maritalStatus: e.target.value as ProfileFilters['maritalStatus'],
                      }))
                    }
                    className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2.5 text-xs text-[#1D1D1F]"
                  >
                    <option value="All">{t('maritalStatus')}</option>
                    <option value="Never Married">{localizeOption('Never Married')}</option>
                    <option value="Divorced">{localizeOption('Divorced')}</option>
                    <option value="Widowed">{localizeOption('Widowed')}</option>
                  </select>

                  <select
                    aria-label={t('allDiets')}
                    value={filters.diet}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        diet: e.target.value as ProfileFilters['diet'],
                      }))
                    }
                    className="min-h-[38px] rounded-lg border border-black/10 bg-[#FBFBFD] px-2.5 text-xs text-[#1D1D1F]"
                  >
                    <option value="All">{t('allDiets')}</option>
                    <option value="Vegetarian">{localizeOption('Vegetarian')}</option>
                    <option value="Non-Vegetarian">{localizeOption('Non-Vegetarian')}</option>
                    <option value="Eggetarian">{localizeOption('Eggetarian')}</option>
                    <option value="Jain">{localizeOption('Jain')}</option>
                  </select>

                  <div className="flex items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D1D1F] cursor-pointer min-h-[38px]">
                      <input
                        type="checkbox"
                        checked={filters.verifiedOnly}
                        onChange={(e) =>
                          setFilters((f) => ({ ...f, verifiedOnly: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#C81E4A] rounded"
                      />
                      {t('verifiedLabel')}
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          city: '',
                          religion: 'All',
                          motherTongue: 'All',
                          maritalStatus: 'All',
                          diet: 'All',
                          minAge: 21,
                          maxAge: 45,
                          verifiedOnly: false,
                        }))
                      }
                      className="text-xs font-medium text-[#C81E4A] hover:underline cursor-pointer"
                    >
                      {t('resetBtn')}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Matches Grid */}
            {filteredProfiles.length === 0 ? (
              <div className="bg-white rounded-3xl border border-black/[0.06] p-10 text-center">
                <h2 className="font-display text-lg font-semibold text-[#1D1D1F]">
                  {t('noProfilesTitle')}
                </h2>
                <p className="mt-2 text-sm text-[#6E6E73]">
                  {t('noProfilesBody')}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      city: '',
                      religion: 'All',
                      motherTongue: 'All',
                      maritalStatus: 'All',
                      diet: 'All',
                      minAge: 21,
                      maxAge: 45,
                      verifiedOnly: false,
                    }))
                  }
                  className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors cursor-pointer"
                >
                  {t('showAllMatches')}
                </button>
              </div>
            ) : (
              <section
                aria-label="Marriage profiles"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredProfiles.map((profile) => (
                  <ProfileCard
                    key={profile.uid}
                    profile={profile}
                    viewerProfile={myProfile}
                    isShortlisted={shortlistSet.has(profile.uid)}
                    interest={interestByPartner.get(profile.uid)}
                    isOwnProfile={!!user && profile.uid === user.uid}
                    flagTier={flaggedStates[profile.uid]?.flagTier ?? 0}
                    onToggleShortlist={handleToggleShortlist}
                    onSelect={setSelectedProfile}
                  />
                ))}
              </section>
            )}
          </div>
        )}

        {activeTab === 'connections' && (
          <ConnectionsView
            user={user}
            myProfile={myProfile}
            myWhatsapp={myWhatsapp}
            incomingInterests={incomingInterests}
            outgoingInterests={outgoingInterests}
            sentIntros={sentIntros}
            shortlists={shortlists}
            blockedUsers={blockedUsers}
            connectionAlerts={alertCardProps}
            onSignIn={handleSignIn}
            onAcceptInterest={handleAcceptInterest}
            onDeclineInterest={handleDeclineInterest}
            onRemoveShortlist={handleRemoveShortlist}
            onUnblockUser={handleUnblockUser}
            onOpenReport={(target) => setReportTarget(target)}
            onBrowseDiscover={() => setActiveTab('discover')}
            onGoToBiodata={() => setActiveTab('biodata')}
          />
        )}

        {activeTab === 'biodata' && (
          <MyBiodataView
            user={user}
            myProfile={myProfile}
            myWhatsapp={myWhatsapp}
            myModerationState={myModerationState}
            connectionAlerts={alertCardProps}
            onSignIn={handleSignIn}
            onSaveProfile={handleSaveProfile}
            onAppealRepublish={handleAppealRepublish}
          />
        )}

        {activeTab === 'terms' && (
          <TermsView
            onBack={() => setActiveTab('discover')}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyView onNavigate={(tab) => setActiveTab(tab)} />
        )}

        {activeTab === 'data-security' && (
          <DataSecurityView onNavigate={(tab) => setActiveTab(tab)} />
        )}

        {activeTab === 'contact' && (
          <ContactView onNavigate={(tab) => setActiveTab(tab)} />
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-6 border-t border-black/[0.06] text-xs text-[#6E6E73] flex flex-wrap items-center justify-between gap-4">
        <span>{t('footerTagline')}</span>
        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className="hover:text-[#1D1D1F] hover:underline transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('privacyTitle')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('data-security')}
            className="hover:text-[#1D1D1F] hover:underline transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('dataSecurityTitle')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className="hover:text-[#1D1D1F] hover:underline transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('termsTitle')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className="hover:text-[#1D1D1F] hover:underline transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('contactTitle')}
          </button>
        </nav>
      </footer>

      <MobileBottomBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={pendingIncomingCount}
      />

      <ProfileDetailSheet
        profile={selectedProfile}
        user={user}
        myProfile={myProfile}
        myWhatsapp={myWhatsapp}
        interest={selectedProfile ? interestByPartner.get(selectedProfile.uid) : undefined}
        isShortlisted={selectedProfile ? shortlistSet.has(selectedProfile.uid) : false}
        flagTier={selectedProfile ? flaggedStates[selectedProfile.uid]?.flagTier ?? 0 : 0}
        canModerate={isDeveloperModerator}
        onClose={() => setSelectedProfile(null)}
        onToggleShortlist={handleToggleShortlist}
        onSendInterest={handleSendInterest}
        onAcceptInterest={handleAcceptInterest}
        onLogCommunityIntro={handleLogCommunityIntro}
        onSignIn={handleSignIn}
        onGoToBiodata={() => setActiveTab('biodata')}
        onOpenReport={(target) => setReportTarget(target)}
        onBlockUser={handleBlockUser}
        onDeveloperKillSwitch={handleDeveloperKillSwitch}
      />

      <SafetyReportModal
        target={reportTarget}
        user={user}
        myProfile={myProfile}
        onClose={() => setReportTarget(null)}
        onSignIn={() => {
          setReportTarget(null);
          handleSignIn();
        }}
        onGoToBiodata={() => {
          setReportTarget(null);
          setSelectedProfile(null);
          setActiveTab('biodata');
        }}
        onBlockOnly={handleBlockUser}
        onSubmitReport={handleReportProfile}
      />

      <LoginConsentModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onConfirmGoogleSignIn={executeGoogleSignIn}
        onReadFullTerms={() => {
          setShowLoginModal(false);
          setSelectedProfile(null);
          setActiveTab('terms');
        }}
      />

      <LanguageSwitcherModal
        open={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onApplyMotherTongue={(mt) => setFilters((f) => ({ ...f, motherTongue: mt }))}
      />

      {connectionAlerts.latestAlert && activeTab !== 'connections' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-40 rounded-2xl bg-white/95 backdrop-blur-md border border-black/[0.08] shadow-xl p-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C81E4A]/10 text-[#C81E4A] flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                {t('notifToastTitle')}
              </p>
              <p className="text-xs text-[#6E6E73] truncate">
                {tf('notifToastBody', { name: connectionAlerts.latestAlert.fromName })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                connectionAlerts.dismissLatestAlert();
                setActiveTab('connections');
              }}
              className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('notifViewBtn')}
            </button>
            <button
              type="button"
              onClick={connectionAlerts.dismissLatestAlert}
              aria-label={t('dismissBtn')}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
