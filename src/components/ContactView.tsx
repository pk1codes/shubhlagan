import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TabId } from '../types';

interface ContactViewProps {
  onNavigate: (tab: TabId) => void;
}

const SUPPORT_EMAIL = 'kapoorsonsin@gmail.com';

export const ContactView: React.FC<ContactViewProps> = ({ onNavigate }) => {
  const { t, tf } = useLanguage();
  const brand = t('brandName');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard restricted in some contexts
    }
  };

  return (
    <section className="max-w-2xl mx-auto py-8 sm:py-12 space-y-8">
      <div className="space-y-2 pb-6 border-b border-black/[0.06]">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1D1F] tracking-tight">
          {t('contactTitle')}
        </h1>
        <p className="text-sm text-[#6E6E73]">
          {tf('contactSubtitle', { brand })}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6E6E73]">{t('contactEmailHeading')}</p>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(tf('contactEmailSubject', { brand }))}`}
            className="font-display text-xl sm:text-2xl font-semibold text-[#1D1D1F] tracking-tight hover:text-[#C81E4A] transition-colors break-all"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(tf('contactEmailSubject', { brand }))}`}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C81E4A] text-white text-xs font-medium hover:bg-[#AE1940] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Mail className="w-4 h-4" />
            {t('contactEmailBtn')}
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-black/10 bg-[#FBFBFD] text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#15803D]" />
                {t('copiedText')}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {t('contactCopyEmailBtn')}
              </>
            )}
          </button>
        </div>
      </div>

      <ol className="divide-y divide-black/[0.06]">
        <li className="py-5 first:pt-0 space-y-1.5">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F]">
            {t('contact1Title')}
          </h2>
          <p className="text-sm text-[#424245] leading-relaxed">
            {t('contact1Body')}
          </p>
        </li>
        <li className="py-5 space-y-1.5">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F]">
            {t('contact2Title')}
          </h2>
          <p className="text-sm text-[#424245] leading-relaxed">
            {t('contact2Body')}
          </p>
        </li>
        <li className="py-5 last:pb-0 space-y-1.5">
          <h2 className="font-display text-base font-semibold text-[#1D1D1F]">
            {t('contact3Title')}
          </h2>
          <p className="text-sm text-[#424245] leading-relaxed">
            {t('contact3Body')}
          </p>
        </li>
      </ol>

      <div className="pt-5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E6E73]">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('privacyTitle')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('data-security')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('dataSecurityTitle')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('termsTitle')}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('backToDiscover')}
        </button>
      </div>
    </section>
  );
};
