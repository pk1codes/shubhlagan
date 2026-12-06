import type { MarriageProfile } from '../types';

export function toWaMeDigits(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

export function buildDirectWhatsappUrl(phone: string, message: string): string {
  const digits = toWaMeDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildShareWhatsappUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildIntroMessage(
  target: Pick<MarriageProfile, 'fullName' | 'city'>,
  senderProfile?: MarriageProfile | null,
  brandName: string = 'Shubh Lagan'
): string {
  if (senderProfile) {
    return `Namaste / Hello ${target.fullName}, I came across your verified profile on ${brandName}. I am ${senderProfile.fullName} (${senderProfile.age}, ${senderProfile.profession} in ${senderProfile.city}, ${senderProfile.religion} · ${senderProfile.motherTongue}) and would appreciate connecting respectfully to explore compatibility for marriage.`;
  }
  return `Namaste / Hello ${target.fullName}, I came across your profile on ${brandName} (${target.city}) and would love for us or our families to connect respectfully for marriage.`;
}

export function buildBiodataShareText(
  profile: MarriageProfile,
  brandName: string = 'Shubh Lagan'
): string {
  const locationLine =
    profile.hometown && profile.hometown.toLowerCase() !== profile.city.toLowerCase()
      ? `${profile.age} yrs · ${profile.height} · ${profile.city} (Family: ${profile.hometown})`
      : `${profile.age} yrs · ${profile.height} · ${profile.city}`;

  const lines = [
    `${brandName} Verified Biodata — ${profile.fullName}`,
    locationLine,
    `${profile.religion} · ${profile.motherTongue}${profile.community ? ` (${profile.community})` : ''}`,
    `Marital Status: ${profile.maritalStatus} · Diet: ${profile.diet}`,
    `Education & Career: ${profile.profession} · ${profile.education}`,
    profile.annualIncome !== 'Prefer not to say'
      ? `Annual Income: ${profile.annualIncome.replace(/\s*LPA\+?/, (m) => (m.includes('+') ? ' Lakhs+ / yr' : ' Lakhs / yr'))}`
      : '',
    `Profile Managed By: ${profile.managedBy} · Timeline: ${profile.intent}`,
    profile.bio ? `About: ${profile.bio}` : '',
    `View & connect on ${brandName}: ${typeof window !== 'undefined' ? window.location.origin : ''}`,
  ].filter(Boolean);

  return lines.join('\n');
}
