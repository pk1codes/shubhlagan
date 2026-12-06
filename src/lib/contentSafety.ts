/**
 * Pre-publish automated content screening (zero paid APIs, 100% client-side).
 * Blocks explicit/abusive phrasing, financial/crypto scams, and off-platform links/phone bypasses
 * in public profile fields and introduction messages.
 */

const EXPLICIT_AND_ABUSE_PATTERNS: RegExp[] = [
  /\b(porn|xxx|nude|nudes|nsfw|escort|prostitute|call\s*girl|sugar\s*daddy|sugar\s*baby|onlyfans|camgirl|stripper|hookup|one\s*night\s*stand|fwb|sexting|horny|erotic|massage\s*service)\b/i,
  /\b(randi|chutiya|madarchod|bhenchod|bhosdike|harami|kamina|gandu|lauda|chut)\b/i,
  /\b(kill\s*yourself|kys|terrorist|bomb\s*attack|rape)\b/i,
];

const SCAM_PATTERNS: RegExp[] = [
  /\b(send\s*money|advance\s*fee|processing\s*fee|registration\s*fee|investment\s*plan|guaranteed\s*return|forex\s*trading|crypto\s*signal|bitcoin\s*profit|upi\s*id|paytm\s*me|gpay\s*me|loan\s*approval)\b/i,
  /\b(lottery\s*winner|gift\s*card|bank\s*otp|share\s*otp)\b/i,
];

const OFF_PLATFORM_LINK_REGEX =
  /(https?:\/\/|www\.|t\.me\/|wa\.me\/|bit\.ly\/|tinyurl\.com\/|[a-z0-9-]+\.(com|in|org|net|io|xyz|co|me)\b)/i;

const EMAIL_IN_TEXT_REGEX = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;

// Matches 7+ digits even when separated by spaces, dots, or hyphens (e.g. 98765 43210)
const PHONE_BYPASS_REGEX = /(?<!\d)(?:\+?\d[\s.-]?){7,15}(?!\d)/;

export interface ContentScreenResult {
  ok: boolean;
  reason?: string;
}

export function screenPublicField(label: string, value: string | undefined | null): ContentScreenResult {
  if (typeof value !== 'string') return { ok: true };
  const text = value.trim();
  if (!text) return { ok: true };

  for (const rx of EXPLICIT_AND_ABUSE_PATTERNS) {
    if (rx.test(text)) {
      return {
        ok: false,
        reason: `Please revise ${label} to keep profiles respectful and marriage-appropriate.`,
      };
    }
  }

  for (const rx of SCAM_PATTERNS) {
    if (rx.test(text)) {
      return {
        ok: false,
        reason: `Please remove financial or promotional wording from ${label}.`,
      };
    }
  }

  if (OFF_PLATFORM_LINK_REGEX.test(text) || EMAIL_IN_TEXT_REGEX.test(text)) {
    return {
      ok: false,
      reason: `Please remove website links, social handles, or emails from ${label}. Contact happens safely after mutual acceptance.`,
    };
  }

  if (PHONE_BYPASS_REGEX.test(text)) {
    return {
      ok: false,
      reason: `Please remove phone numbers from ${label}. Your WhatsApp number stays private in its dedicated field until mutual acceptance.`,
    };
  }

  return { ok: true };
}

export function screenProfileFields(fields: {
  fullName: string;
  city: string;
  hometown: string;
  profession: string;
  education: string;
  community: string;
  bio: string;
}): ContentScreenResult {
  const checks: [string, string][] = [
    ['Full Name', fields.fullName],
    ['City', fields.city],
    ['Hometown', fields.hometown],
    ['Profession', fields.profession],
    ['Education', fields.education],
    ['Community', fields.community],
    ['About & Family Values', fields.bio],
  ];

  for (const [label, val] of checks) {
    const res = screenPublicField(label, val);
    if (!res.ok) return res;
  }

  return { ok: true };
}

export function screenIntroMessage(message: string): ContentScreenResult {
  return screenPublicField('your introduction message', message);
}

export function formatModerationCategory(reason?: string): string {
  switch (reason) {
    case 'inappropriate_photo':
      return 'Photo guideline review';
    case 'abusive_text':
      return 'Profile wording review';
    case 'scam_or_money':
      return 'Suspicious / promotional activity';
    case 'fake_profile':
      return 'Profile authenticity check';
    case 'harassment':
      return 'Respectful communication guidelines';
    default:
      return 'Community safety guidelines';
  }
}
