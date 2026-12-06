import React, { useEffect, useMemo, useState } from 'react';
import { Check, Languages, Search, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { INDIAN_LANGUAGES, type IndianLanguageMeta } from '../i18n/languages';
import type { MotherTongueOption } from '../types';

interface LanguageSwitcherButtonProps {
  onClick: () => void;
}

export const LanguageSwitcherButton: React.FC<LanguageSwitcherButtonProps> = ({ onClick }) => {
  const { languageMeta } = useLanguage();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Change language (current: ${languageMeta.englishName})`}
      title={`Language: ${languageMeta.englishName} (${languageMeta.nativeName})`}
      className="min-h-[44px] px-3 py-2 rounded-xl border border-black/10 bg-white/90 hover:bg-[#F2F2F7] active:scale-[0.98] transition-all inline-flex items-center gap-1.5 text-xs font-medium text-[#1D1D1F] whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Languages className="w-4 h-4 text-[#C81E4A] shrink-0" />
      <span className="max-w-[72px] truncate">{languageMeta.shortCode}</span>
    </button>
  );
};

interface LanguageSwitcherModalProps {
  open: boolean;
  onClose: () => void;
  onApplyMotherTongue?: (motherTongue: MotherTongueOption | 'All') => void;
}

export const LanguageSwitcherModal: React.FC<LanguageSwitcherModalProps> = ({
  open,
  onClose,
  onApplyMotherTongue,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [syncDiscoverFilter, setSyncDiscoverFilter] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_LANGUAGES;
    return INDIAN_LANGUAGES.filter(
      (item) =>
        item.nativeName.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.regionHint.toLowerCase().includes(q) ||
        item.searchKeywords.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  const handleSelectLanguage = (item: IndianLanguageMeta) => {
    setLanguage(item.code);
    if (syncDiscoverFilter && onApplyMotherTongue) {
      if (item.code === 'en') {
        onApplyMotherTongue('All');
      } else if (item.motherTongueMatch) {
        onApplyMotherTongue(item.motherTongueMatch);
      }
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-switcher-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/[0.06] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grabber */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-black/15" />
        </div>

        {/* Header */}
        <div className="px-6 pt-4 sm:pt-6 pb-4 border-b border-black/[0.06] space-y-4 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="language-switcher-title"
                className="font-display text-lg sm:text-xl font-semibold text-[#1D1D1F] tracking-tight"
              >
                {t('chooseLanguageTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-[#6E6E73]">
                {t('chooseLanguageSubtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {language !== 'en' && (
                <button
                  type="button"
                  onClick={() => handleSelectLanguage(INDIAN_LANGUAGES[0])}
                  className="min-h-[38px] px-3 rounded-xl border border-black/10 bg-[#FBFBFD] text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
                >
                  {t('quickEnglish')}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close language switcher"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Instant search by language, script, or state */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredLanguages.length === 1) {
                  e.preventDefault();
                  handleSelectLanguage(filteredLanguages[0]);
                }
              }}
              placeholder={t('searchLanguagePlaceholder')}
              aria-label={t('searchLanguagePlaceholder')}
              className="w-full min-h-[44px] rounded-xl border border-black/10 bg-[#FBFBFD] pl-10 pr-4 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#C81E4A]/30 focus:border-[#C81E4A]"
            />
          </div>
        </div>

        {/* Tactile Native-Script Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {filteredLanguages.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6E6E73]">
              {t('noLanguageFound')}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredLanguages.map((item) => {
                const isSelected = item.code === language;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectLanguage(item)}
                    className={`group text-left rounded-2xl p-3.5 min-h-[76px] border transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'border-[#C81E4A] bg-[#FDF2F5] shadow-[0_2px_10px_rgba(200,30,74,0.08)]'
                        : 'border-black/[0.08] bg-[#FBFBFD] hover:bg-[#F2F2F7] hover:border-black/15'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-base font-semibold leading-snug ${
                          isSelected ? 'text-[#C81E4A]' : 'text-[#1D1D1F]'
                        }`}
                      >
                        {item.nativeName}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#C81E4A] shrink-0 mt-0.5" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-[#424245]">
                        {item.englishName}
                      </div>
                      <div className="text-[11px] text-[#86868B] truncate">
                        {item.regionHint}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Convenient Optional Match-Filter Sync */}
        {onApplyMotherTongue && (
          <div className="px-6 py-3.5 bg-[#FBFBFD] border-t border-black/[0.06] shrink-0">
            <label className="inline-flex items-center gap-2.5 text-xs text-[#424245] cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                checked={syncDiscoverFilter}
                onChange={(e) => setSyncDiscoverFilter(e.target.checked)}
                className="w-4 h-4 accent-[#C81E4A] rounded cursor-pointer"
              />
              <span>{t('alsoFilterMatchLabel')}</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
