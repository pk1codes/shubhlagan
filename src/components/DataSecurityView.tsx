import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TabId } from '../types';

interface DataSecurityViewProps {
  onNavigate: (tab: TabId) => void;
}

export const DataSecurityView: React.FC<DataSecurityViewProps> = ({ onNavigate }) => {
  const { t, tf } = useLanguage();
  const brand = t('brandName');

  const items = [
    {
      title: t('security1Title'),
      body: tf('security1Body', { brand }),
    },
    {
      title: t('security2Title'),
      body: t('security2Body'),
    },
    {
      title: t('security3Title'),
      body: t('security3Body'),
    },
    {
      title: t('security4Title'),
      body: t('security4Body'),
    },
    {
      title: t('security5Title'),
      body: t('security5Body'),
    },
  ];

  return (
    <section className="max-w-2xl mx-auto py-8 sm:py-12 space-y-8">
      <div className="space-y-2 pb-6 border-b border-black/[0.06]">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1D1F] tracking-tight">
          {t('dataSecurityTitle')}
        </h1>
        <p className="text-sm text-[#6E6E73]">
          {t('securitySubtitle')}
        </p>
      </div>

      <ol className="divide-y divide-black/[0.06]">
        {items.map((item) => (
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
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('privacyTitle')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('termsTitle')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="underline hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            {t('contactTitle')}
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
