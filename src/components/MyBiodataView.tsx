import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { AlertTriangle, Camera, CheckCircle2, Lock, MessageCircle, Minus, Plus, RefreshCw, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { formatModerationCategory, screenProfileFields } from '../lib/contentSafety';
import { clampString, isValidWhatsAppNumber } from '../lib/firebase';
import { compressPortraitFile } from '../lib/imageCompressor';
import {
  ALL_VALID_INCOMES,
  assembleE164Phone,
  cleanLocalPhoneInput,
  COUNTRY_DIAL_CODES,
  HEIGHT_OPTIONS,
  normalizeHeightOption,
  SALARY_STEPS_5L,
  splitPhoneWithCountryCode,
  stepSalary5L,
} from '../lib/profileOptions';
import { sanitizeCompatibility } from '../lib/compatibility';
import { consumeRateLimit, isAllowedUploadPhotoUrl, sanitizePlainText } from '../lib/security';
import { buildBiodataShareText, buildShareWhatsappUrl } from '../lib/whatsapp';
import type {
  AnnualIncomeOption,
  DietOption,
  GenderOption,
  ManagedByOption,
  MaritalStatusOption,
  MarriageIntent,
  MarriageProfile,
  ModerationState,
  MotherTongueOption,
  ProfileCompatibility,
  ReligionOption,
} from '../types';
import { ConnectionAlertsCard, type ConnectionAlertsStateProps } from './ConnectionAlertsCard';
import { DeepCompatibilityDrawer } from './DeepCompatibilityDrawer';
import { PWAInstallButton } from './PWAInstallButton';

interface MyBiodataViewProps {
  user: User | null;
  myProfile: MarriageProfile | null;
  myWhatsapp: string;
  myModerationState: ModerationState | null;
  connectionAlerts: ConnectionAlertsStateProps;
  onSignIn: () => void;
  onSaveProfile: (
    profileData: Omit<
      MarriageProfile,
      'uid' | 'isVerified' | 'source' | 'conciergeWhatsapp' | 'createdAt' | 'updatedAt'
    >,
    whatsappNumber: string
  ) => Promise<void>;
  onAppealRepublish: () => Promise<void>;
}

const RELIGION_OPTIONS: ReligionOption[] = [
  'Hindu',
  'Muslim',
  'Sikh',
  'Christian',
  'Jain',
  'Buddhist',
  'Parsi',
  'Other',
];

const LANGUAGE_OPTIONS: MotherTongueOption[] = [
  'Hindi',
  'Punjabi',
  'Marathi',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Urdu',
  'Odia',
  'English',
  'Other',
];

const MARITAL_OPTIONS: MaritalStatusOption[] = ['Never Married', 'Divorced', 'Widowed'];
const MANAGED_BY_OPTIONS: ManagedByOption[] = ['Self', 'Parents', 'Sibling', 'Relative'];
const DIET_OPTIONS: DietOption[] = ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Jain'];
const INTENT_OPTIONS: MarriageIntent[] = [
  'Marrying within 6 months',
  'Marrying within 1 year',
  'Getting to know first',
];

export const MyBiodataView: React.FC<MyBiodataViewProps> = ({
  user,
  myProfile,
  myWhatsapp,
  myModerationState,
  connectionAlerts,
  onSignIn,
  onSaveProfile,
  onAppealRepublish,
}) => {
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<GenderOption>('Bride');
  const [age, setAge] = useState<number>(27);
  const [height, setHeight] = useState("5'6\"");
  const [city, setCity] = useState('');
  const [hometown, setHometown] = useState('');
  const [profession, setProfession] = useState('');
  const [education, setEducation] = useState('');
  const [annualIncome, setAnnualIncome] = useState<AnnualIncomeOption>('Prefer not to say');
  const [religion, setReligion] = useState<ReligionOption>('Hindu');
  const [motherTongue, setMotherTongue] = useState<MotherTongueOption>('Hindi');
  const [community, setCommunity] = useState('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatusOption>('Never Married');
  const [managedBy, setManagedBy] = useState<ManagedByOption>('Self');
  const [diet, setDiet] = useState<DietOption>('Vegetarian');
  const [intent, setIntent] = useState<MarriageIntent>('Marrying within 1 year');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoUrl2, setPhotoUrl2] = useState('');
  const [whatsappDialCode, setWhatsappDialCode] = useState('+91');
  const [whatsappLocal, setWhatsappLocal] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [compatibility, setCompatibility] = useState<ProfileCompatibility>({});

  const [saving, setSaving] = useState(false);
  const [appealing, setAppealing] = useState(false);
  const [compressingSlot, setCompressingSlot] = useState<1 | 2 | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [botTrap, setBotTrap] = useState('');
  const { t, tf, localizeOption } = useLanguage();

  useEffect(() => {
    if (myProfile) {
      setFullName(myProfile.fullName || '');
      setGender(myProfile.gender === 'Groom' ? 'Groom' : 'Bride');
      setAge(Number.isFinite(myProfile.age) ? Math.min(70, Math.max(21, Math.round(myProfile.age))) : 27);
      setHeight(normalizeHeightOption(myProfile.height));
      setCity(myProfile.city || '');
      setHometown(myProfile.hometown || myProfile.city || '');
      setProfession(myProfile.profession || '');
      setEducation(myProfile.education || '');
      setAnnualIncome(ALL_VALID_INCOMES.includes(myProfile.annualIncome) ? myProfile.annualIncome : 'Prefer not to say');
      setReligion(RELIGION_OPTIONS.includes(myProfile.religion) ? myProfile.religion : 'Hindu');
      setMotherTongue(LANGUAGE_OPTIONS.includes(myProfile.motherTongue) ? myProfile.motherTongue : 'Hindi');
      setCommunity(myProfile.community || '');
      setMaritalStatus(MARITAL_OPTIONS.includes(myProfile.maritalStatus) ? myProfile.maritalStatus : 'Never Married');
      setManagedBy(MANAGED_BY_OPTIONS.includes(myProfile.managedBy) ? myProfile.managedBy : 'Self');
      setDiet(DIET_OPTIONS.includes(myProfile.diet) ? myProfile.diet : 'Vegetarian');
      setIntent(INTENT_OPTIONS.includes(myProfile.intent) ? myProfile.intent : 'Marrying within 1 year');
      setBio(myProfile.bio || '');
      setPhotoUrl(myProfile.photoUrl || '');
      setPhotoUrl2(myProfile.photoUrl2 || '');
      setIsPublished(myProfile.isPublished ?? true);
      setCompatibility(sanitizeCompatibility(myProfile.compatibility) || {});
    } else if (user?.displayName) {
      setFullName(user.displayName);
      if (user.photoURL) {
        setPhotoUrl(user.photoURL);
      }
    }
    if (myWhatsapp) {
      const parsed = splitPhoneWithCountryCode(myWhatsapp);
      setWhatsappDialCode(parsed.dialCode);
      setWhatsappLocal(parsed.localNumber);
    }
  }, [myProfile, myWhatsapp, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setSavedNotice(false);

    if (botTrap.trim() !== '') {
      return;
    }

    if (!user) {
      onSignIn();
      return;
    }

    const cleanedPhone = assembleE164Phone(whatsappDialCode, whatsappLocal);
    const localDigits = cleanLocalPhoneInput(whatsappLocal, whatsappDialCode);
    if (
      !isValidWhatsAppNumber(cleanedPhone) ||
      (whatsappDialCode === '+91' && localDigits.length !== 10)
    ) {
      setErrorText(t('errInvalidWhatsapp'));
      return;
    }
    const cleanFullName = sanitizePlainText(fullName, 60);
    if (cleanFullName.length < 2) {
      setErrorText(t('errNameMin'));
      return;
    }
    if (age < 21 || age > 70) {
      setErrorText(t('errAgeRange'));
      return;
    }
    const cleanHeight = sanitizePlainText(height, 16);
    const cleanCity = sanitizePlainText(city, 50);
    const cleanHometown = sanitizePlainText(hometown || city, 50);
    const cleanProfession = sanitizePlainText(profession, 80);
    const cleanEducation = sanitizePlainText(education, 80);
    const cleanCommunity = sanitizePlainText(community, 60);
    const cleanBio = sanitizePlainText(bio, 400);

    if (cleanHeight.length < 2) {
      setErrorText(t('errHeightRequired'));
      return;
    }
    if (cleanCity.length < 2 || cleanHometown.length < 2) {
      setErrorText(t('errCityRequired'));
      return;
    }
    if (cleanProfession.length < 2 || cleanEducation.length < 2) {
      setErrorText('Please enter your profession and education (at least 2 characters each).');
      return;
    }

    const safetyResult = screenProfileFields({
      fullName: cleanFullName,
      city: cleanCity,
      hometown: cleanHometown,
      profession: cleanProfession,
      education: cleanEducation,
      community: cleanCommunity,
      bio: cleanBio,
    });
    if (!safetyResult.ok) {
      setErrorText(safetyResult.reason || 'Please revise flagged profile wording before saving.');
      return;
    }

    const isPhoto1Valid =
      isAllowedUploadPhotoUrl(photoUrl) || (Boolean(myProfile?.photoUrl) && photoUrl === myProfile?.photoUrl);
    const isPhoto2Valid =
      isAllowedUploadPhotoUrl(photoUrl2) || (Boolean(myProfile?.photoUrl2) && photoUrl2 === myProfile?.photoUrl2);

    if (!isPhoto1Valid || !isPhoto2Valid) {
      setErrorText(t('errPhotoUploadDevice'));
      return;
    }

    const cleanCompatibility = sanitizeCompatibility(compatibility);

    setSaving(true);
    try {
      await onSaveProfile(
        {
          fullName: cleanFullName,
          gender,
          age: Math.round(Number(age)),
          height: cleanHeight,
          city: cleanCity,
          hometown: cleanHometown,
          profession: cleanProfession,
          education: cleanEducation,
          annualIncome,
          religion,
          motherTongue,
          community: cleanCommunity,
          maritalStatus,
          managedBy,
          diet,
          intent,
          bio: cleanBio,
          photoUrl: clampString(photoUrl, 90000),
          photoUrl2: clampString(photoUrl2, 90000),
          whatsappEnabled: true,
          isPublished,
          ...(cleanCompatibility ? { compatibility: cleanCompatibility } : {}),
        },
        cleanedPhone
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errUnableSaveBiodata'));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (slot: 1 | 2, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const rateCheck = consumeRateLimit('photo_upload');
    if (!rateCheck.allowed) {
      setErrorText(rateCheck.message || 'Please wait a moment before uploading another photo.');
      return;
    }

    setErrorText('');
    setCompressingSlot(slot);
    try {
      const result = await compressPortraitFile(file);
      if (slot === 1) {
        setPhotoUrl(result.dataUrl);
      } else {
        setPhotoUrl2(result.dataUrl);
      }
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errPhotoCompress'));
    } finally {
      setCompressingSlot(null);
    }
  };

  const activeCountry =
    COUNTRY_DIAL_CODES.find((c) => c.code === whatsappDialCode) || COUNTRY_DIAL_CODES[0];
  const hasCustomHeight = Boolean(height) && !HEIGHT_OPTIONS.some((h) => h.value === height);

  const previewProfile: MarriageProfile = {
    uid: user?.uid || 'preview',
    fullName: fullName || 'Your Name',
    gender,
    age,
    height: height || "5'6\"",
    city: city || 'Your City',
    hometown: hometown || city || 'Hometown',
    profession: profession || 'Profession',
    education: education || 'Education',
    annualIncome,
    religion,
    motherTongue,
    community,
    maritalStatus,
    managedBy,
    diet,
    intent,
    bio,
    photoUrl,
    photoUrl2,
    whatsappEnabled: Boolean(whatsappLocal.trim()),
    isPublished,
    isVerified: !!user?.emailVerified,
    compatibility: sanitizeCompatibility(compatibility),
  };

  const quarantinedMs = (() => {
    const q = myModerationState?.quarantinedAt as { toMillis?: () => number; seconds?: number } | undefined;
    if (!q) return 0;
    if (typeof q.toMillis === 'function') return q.toMillis();
    if (typeof q.seconds === 'number') return q.seconds * 1000;
    return 0;
  })();
  const cooldownRemainingHours = quarantinedMs
    ? Math.max(0, Math.ceil((quarantinedMs + 24 * 60 * 60 * 1000 - Date.now()) / (60 * 60 * 1000)))
    : 24;
  const canAppealNow =
    myModerationState?.flagTier === 2 &&
    !myModerationState.locked &&
    myModerationState.appealCount === 0 &&
    quarantinedMs > 0 &&
    Date.now() >= quarantinedMs + 24 * 60 * 60 * 1000;

  const localizedModCategory = (() => {
    switch (myModerationState?.lastReason) {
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
        return formatModerationCategory(myModerationState?.lastReason) && t('modCatDefault');
    }
  })();

  const handleAppealClick = async () => {
    setErrorText('');
    setAppealing(true);
    try {
      await onAppealRepublish();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t('errUnableRepublish'));
    } finally {
      setAppealing(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto py-6 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1D1F] tracking-tight">
            {t('biodataTitle')}
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            {t('biodataSubtitle')}
          </p>
        </div>

        {myProfile && (
          <a
            href={buildShareWhatsappUrl(buildBiodataShareText(previewProfile, t('brandName')))}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-medium hover:bg-[#166534] transition-colors whitespace-nowrap self-start"
          >
            <MessageCircle className="w-4 h-4" />
            {t('shareBiodataWhatsapp')}
          </a>
        )}
      </div>

      {user && myModerationState?.flagTier === 2 && (
        <div className="rounded-3xl bg-[#FFF8F6] border border-[#C81E4A]/25 p-5 sm:p-6 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#C81E4A] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#1D1D1F]">
                {t('pausedTitle')}
              </h2>
              <p className="text-xs text-[#424245] leading-relaxed">
                {t('pausedCategoryPrefix')}{' '}
                <span className="font-medium">{localizedModCategory}</span>.{' '}
                {myModerationState.locked
                  ? t('pausedLockedDesc')
                  : canAppealNow
                  ? t('pausedReadyDesc')
                  : tf('pausedCooldownDesc', { hours: cooldownRemainingHours })}
              </p>
              {myModerationState.moderatorNote?.trim() && (
                <div className="mt-2 rounded-xl bg-white border border-[#C81E4A]/15 px-3.5 py-2.5 text-xs text-[#1D1D1F] leading-relaxed">
                  <span className="font-semibold text-[#C81E4A]">
                    {t('modPausedModeratorNotePrefix')}{' '}
                  </span>
                  <span>{myModerationState.moderatorNote}</span>
                </div>
              )}
            </div>
          </div>
          {canAppealNow && (
            <div className="pl-8">
              <button
                type="button"
                disabled={appealing}
                onClick={handleAppealClick}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {appealing ? t('republishingBtn') : t('requestRepublishBtn')}
              </button>
            </div>
          )}
        </div>
      )}

      {!user ? (
        <div className="bg-white rounded-3xl border border-black/[0.06] p-8 text-center space-y-4 shadow-sm">
          <ShieldCheck className="w-8 h-8 text-[#C81E4A] mx-auto" />
          <h2 className="font-display text-xl font-semibold text-[#1D1D1F]">
            {t('verifyGoogleTitle')}
          </h2>
          <p className="text-sm text-[#6E6E73] max-w-md mx-auto leading-relaxed">
            {t('verifyGoogleBody')}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C81E4A] text-white text-sm font-medium hover:bg-[#AE1940] active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('continueWithGoogle')}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6"
        >
          <input
            type="text"
            name="company_website"
            value={botTrap}
            onChange={(e) => setBotTrap(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only"
          />
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/[0.06]">
            <div className="flex items-center gap-2 text-xs text-[#424245]">
              <ShieldCheck className="w-4 h-4 text-[#C81E4A]" />
              <span>{tf('signedInAs', { email: user.email || '' })}</span>
            </div>

            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[44px]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="sr-only peer"
              />
              <span className="w-11 h-6 bg-[#E5E5EA] rounded-full peer peer-checked:bg-[#15803D] relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:bg-white after:rounded-full after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
              <span className="text-xs font-medium text-[#1D1D1F]">
                {isPublished ? t('publishedInDiscover') : t('hiddenDraft')}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="bio-name" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelFullName')}
              </label>
              <input
                id="bio-name"
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('phFullName')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelProfileFor')}
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2F2F7]">
                {(['Groom', 'Bride'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGender(option)}
                    className={`min-h-[38px] rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      gender === option
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {localizeOption(option)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
              <div>
                <span id="bio-age-label" className="block text-xs font-medium text-[#424245] mb-1.5">
                  {t('labelAgeRange')}
                </span>
                <div
                  role="group"
                  aria-labelledby="bio-age-label"
                  className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] flex items-center justify-between overflow-hidden"
                >
                  <button
                    type="button"
                    disabled={age <= 21}
                    onClick={() => setAge((prev) => Math.max(21, prev - 1))}
                    aria-label="Decrease age"
                    className="w-11 min-h-[44px] flex items-center justify-center text-[#1D1D1F] hover:bg-[#F2F2F7] active:bg-[#E5E5EA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="flex-1 text-center text-sm font-medium text-[#1D1D1F] tabular-nums whitespace-nowrap px-2">
                    {age} {t('yrsLabel')}
                  </span>
                  <button
                    type="button"
                    disabled={age >= 70}
                    onClick={() => setAge((prev) => Math.min(70, prev + 1))}
                    aria-label="Increase age"
                    className="w-11 min-h-[44px] flex items-center justify-center text-[#1D1D1F] hover:bg-[#F2F2F7] active:bg-[#E5E5EA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="bio-height" className="block text-xs font-medium text-[#424245] mb-1.5">
                  {t('labelHeight')}
                </label>
                <select
                  id="bio-height"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3 text-sm text-[#1D1D1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
                >
                  {hasCustomHeight && <option value={height}>{height}</option>}
                  {HEIGHT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="bio-managed-by" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelManagedBy')}
              </label>
              <select
                id="bio-managed-by"
                value={managedBy}
                onChange={(e) => setManagedBy(e.target.value as ManagedByOption)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {MANAGED_BY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bio-religion" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelReligion')}
              </label>
              <select
                id="bio-religion"
                value={religion}
                onChange={(e) => setReligion(e.target.value as ReligionOption)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {RELIGION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bio-language" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelMotherTongue')}
              </label>
              <select
                id="bio-language"
                value={motherTongue}
                onChange={(e) => setMotherTongue(e.target.value as MotherTongueOption)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bio-marital" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelMaritalStatus')}
              </label>
              <select
                id="bio-marital"
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value as MaritalStatusOption)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {MARITAL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bio-diet" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelDiet')}
              </label>
              <select
                id="bio-diet"
                value={diet}
                onChange={(e) => setDiet(e.target.value as DietOption)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {DIET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bio-city" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelCity')}
              </label>
              <input
                id="bio-city"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t('phCity')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div>
              <label htmlFor="bio-hometown" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelHometown')}
              </label>
              <input
                id="bio-hometown"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={hometown}
                onChange={(e) => setHometown(e.target.value)}
                placeholder={t('phHometown')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div>
              <label htmlFor="bio-profession" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelProfession')}
              </label>
              <input
                id="bio-profession"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder={t('phProfession')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div>
              <label htmlFor="bio-education" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelEducation')}
              </label>
              <input
                id="bio-education"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder={t('phEducation')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span id="bio-income-label" className="text-xs font-medium text-[#424245]">
                  {t('labelIncomeBracket')}
                </span>
                <div className="flex items-center gap-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAnnualIncome('Prefer not to say')}
                    className={`cursor-pointer whitespace-nowrap transition-colors ${
                      annualIncome === 'Prefer not to say'
                        ? 'font-semibold text-[#C81E4A]'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {localizeOption('Prefer not to say')}
                  </button>
                  <span aria-hidden="true" className="text-[#D1D1D6]">·</span>
                  <button
                    type="button"
                    onClick={() => setAnnualIncome('Homemaker / Studying')}
                    className={`cursor-pointer whitespace-nowrap transition-colors ${
                      annualIncome === 'Homemaker / Studying'
                        ? 'font-semibold text-[#C81E4A]'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {localizeOption('Homemaker / Studying')}
                  </button>
                </div>
              </div>
              <div
                role="group"
                aria-labelledby="bio-income-label"
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] flex items-center justify-between overflow-hidden"
              >
                <button
                  type="button"
                  disabled={annualIncome === SALARY_STEPS_5L[0]}
                  onClick={() => setAnnualIncome((prev) => stepSalary5L(prev, -1))}
                  aria-label="Decrease annual salary by 5 Lakhs"
                  className="w-11 min-h-[44px] flex items-center justify-center text-[#1D1D1F] hover:bg-[#F2F2F7] active:bg-[#E5E5EA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span
                  className={`flex-1 text-center text-sm font-medium tabular-nums truncate px-2 ${
                    annualIncome === 'Prefer not to say' ? 'text-[#6E6E73]' : 'text-[#1D1D1F]'
                  }`}
                >
                  {localizeOption(annualIncome)}
                </span>
                <button
                  type="button"
                  disabled={annualIncome === SALARY_STEPS_5L[SALARY_STEPS_5L.length - 1]}
                  onClick={() => setAnnualIncome((prev) => stepSalary5L(prev, 1))}
                  aria-label="Increase annual salary by 5 Lakhs"
                  className="w-11 min-h-[44px] flex items-center justify-center text-[#1D1D1F] hover:bg-[#F2F2F7] active:bg-[#E5E5EA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="bio-community" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelCommunityOptional')}
              </label>
              <input
                id="bio-community"
                type="text"
                maxLength={60}
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
                placeholder={t('phCommunity')}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="bio-intent" className="block text-xs font-medium text-[#424245] mb-1.5">
                {t('labelTimeline')}
              </label>
              <select
                id="bio-intent"
                value={intent}
                onChange={(e) => setIntent(e.target.value as MarriageIntent)}
                className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] px-3.5 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
              >
                {INTENT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {localizeOption(opt)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Private WhatsApp Input */}
          <div className="rounded-2xl bg-[#FBFBFD] border border-black/[0.08] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="bio-whatsapp" className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                <Lock className="w-3.5 h-3.5 text-[#15803D]" />
                {t('labelPrivateWhatsapp')}
              </label>
              <span className="text-[11px] text-[#6E6E73]">{t('hiddenUntilAccept')}</span>
            </div>
            <div className="flex items-stretch gap-2">
              <select
                id="bio-whatsapp-code"
                aria-label={t('labelCountryCode')}
                value={whatsappDialCode}
                onChange={(e) => setWhatsappDialCode(e.target.value)}
                className="w-36 sm:w-44 shrink-0 min-h-[44px] rounded-xl border border-black/10 bg-white px-2.5 text-xs sm:text-sm font-medium text-[#1D1D1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
              >
                {COUNTRY_DIAL_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.optionLabel}
                  </option>
                ))}
              </select>
              <input
                id="bio-whatsapp"
                type="tel"
                inputMode="numeric"
                required
                maxLength={15}
                value={whatsappLocal}
                onChange={(e) => setWhatsappLocal(cleanLocalPhoneInput(e.target.value, whatsappDialCode))}
                placeholder={activeCountry.placeholder}
                className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#1D1D1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="bio-about" className="text-xs font-medium text-[#424245]">
                {t('labelAboutFamily')}
              </label>
              <span className="text-xs text-[#6E6E73] tabular-nums">{bio.length}/400</span>
            </div>
            <textarea
              id="bio-about"
              rows={3}
              maxLength={400}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t('phAboutFamily')}
              className="w-full rounded-2xl border border-black/10 bg-[#FBFBFD] px-4 py-3 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
            />
          </div>

          {/* 2-Photo Portrait Uploader */}
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#1D1D1F]">
                {t('portraitPhotosTitle')}
              </p>
              <p className="text-xs text-[#6E6E73] mt-0.5">
                {t('portraitPhotosDesc')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {([
                {
                  slot: 1 as const,
                  label: t('photo1Label'),
                  value: photoUrl,
                  setter: setPhotoUrl,
                },
                {
                  slot: 2 as const,
                  label: t('photo2Label'),
                  value: photoUrl2,
                  setter: setPhotoUrl2,
                },
              ]).map((item) => (
                <div
                  key={item.slot}
                  className="rounded-2xl bg-[#FBFBFD] border border-black/[0.08] p-4 space-y-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-20 rounded-xl bg-[#F2F2F7] overflow-hidden shrink-0 flex items-center justify-center border border-black/[0.06]">
                      {item.value ? (
                        <img
                          src={item.value}
                          alt={`${item.label}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-display text-sm font-semibold text-[#86868B]">
                          {item.slot}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <p className="text-xs font-medium text-[#1D1D1F]">{item.label}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors cursor-pointer">
                          <Camera className="w-3.5 h-3.5" />
                          <span>
                            {compressingSlot === item.slot
                              ? t('processingBtn')
                              : item.value
                              ? t('replaceBtn')
                              : t('uploadBtn')}
                          </span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.avif,.heic,.heif,.dng,image/*"
                            disabled={compressingSlot !== null}
                            onChange={(e) => handlePhotoUpload(item.slot, e)}
                            className="sr-only"
                          />
                        </label>

                        {item.value && (
                          <button
                            type="button"
                            onClick={() => item.setter('')}
                            aria-label={`${t('declineBtn')} ${item.label}`}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-black/10 bg-white text-[#6E6E73] hover:text-[#C81E4A] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expandable More Information / Deep Compatibility Drawer */}
          <DeepCompatibilityDrawer value={compatibility} onChange={setCompatibility} />

          {errorText && <p className="text-xs font-medium text-[#C81E4A]">{errorText}</p>}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#15803D]">
              {savedNotice && (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t('biodataSavedMsg')}</span>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] px-7 py-3 rounded-xl bg-[#C81E4A] text-white text-sm font-medium hover:bg-[#AE1940] active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
            >
              {saving ? t('savingBtn') : t('saveBiodataBtn')}
            </button>
          </div>
        </form>
      )}

      {user && (savedNotice || Boolean(myProfile?.isPublished)) && (
        <ConnectionAlertsCard variant="post-save" {...connectionAlerts} />
      )}

      {/* Free PWA & Google Play Store (TWA) Readiness Card */}
      <div className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F]">
            <Smartphone className="w-4 h-4 text-[#C81E4A]" />
            <span>{t('pwaCardTitle')}</span>
          </div>
          <p className="text-xs text-[#6E6E73] leading-relaxed">
            {t('pwaCardDesc')}
          </p>
        </div>
        <div className="sm:w-52 shrink-0">
          <PWAInstallButton variant="card" />
        </div>
      </div>
    </section>
  );
};
