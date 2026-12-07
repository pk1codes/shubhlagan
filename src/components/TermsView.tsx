import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TabId } from '../types';

interface TermsViewProps {
  onBack: () => void;
  onNavigate?: (tab: TabId) => void;
}

export const TermsView: React.FC<TermsViewProps> = ({ onBack, onNavigate }) => {
  const { t, tf } = useLanguage();
  const brand = t('brandName');

  const termsItems = [
    {
      title: t('terms1Title'),
      body: tf('terms1Body', { brand }),
    },
    {
      title: t('terms2Title'),
      body: t('terms2Body'),
    },
    {
      title: t('terms3Title'),
      body: t('terms3Body'),
    },
    {
      title: t('terms4Title'),
      body: t('terms4Body'),
    },
    {
      title: t('terms5Title'),
      body: tf('terms5Body', { brand }),
    },
    {
      title: t('terms6Title'),
      body: tf('terms6Body', { brand }),
    },
  ];

  return (
    <section className="max-w-2xl mx-auto py-8 sm:py-12 space-y-8">
      <div className="space-y-2 pb-6 border-b border-black/[0.06]">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1D1F] tracking-tight">
          {t('termsTitle')}
        </h1>
        <p className="text-sm text-[#6E6E73]">
          {t('termsSubtitle')}
        </p>
      </div>

      <ol className="divide-y divide-black/[0.06]">
        {termsItems.map((item) => (
          <li key={item.title} className="py-5 first:pt-0 last:pb-0 space-y-1.5">
            <h2 className="font-display text-base font-semibold text-[#1D1D1F]">
              {item.title}
            </h2>
            <p className="text-sm text-[#424245] leading-relaxed">{item.body}</p>
          </li>
        ))}
      </ol>

      <div className="pt-5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E6E73]">
          <span>{t('termsFooterNote')}</span>
          {onNavigate && (
            <>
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
                onClick={() => onNavigate('contact')}
                className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
              >
                {t('contactTitle')}
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('backToDiscover')}
        </button>
      </div>
    </section>
  );
};
