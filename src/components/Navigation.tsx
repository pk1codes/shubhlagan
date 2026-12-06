import React from 'react';
import type { User } from 'firebase/auth';
import { Compass, HeartHandshake, UserRound } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TabId } from '../types';
import { LanguageSwitcherButton } from './LanguageSwitcher';

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  user: User | null;
  pendingCount: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenLanguage: () => void;
}

export const TopBar: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  user,
  pendingCount,
  onSignIn,
  onSignOut,
  onOpenLanguage,
}) => {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 h-13 md:h-16 bg-[#FBFBFD]/85 backdrop-blur-xl border-b border-black/[0.06]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="font-display text-xl font-bold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E4A] rounded-md"
        >
          {t('brandName')}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className={`min-h-[44px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeTab === 'discover'
                ? 'text-[#1D1D1F] border-[#C81E4A]'
                : 'text-[#6E6E73] border-transparent hover:text-[#1D1D1F]'
            }`}
          >
            {t('navDiscover')}
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('connections')}
            className={`min-h-[44px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeTab === 'connections'
                ? 'text-[#1D1D1F] border-[#C81E4A]'
                : 'text-[#6E6E73] border-transparent hover:text-[#1D1D1F]'
            }`}
          >
            {t('navConnections')}{pendingCount > 0 ? ` (${pendingCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('biodata')}
            className={`min-h-[44px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeTab === 'biodata'
                ? 'text-[#1D1D1F] border-[#C81E4A]'
                : 'text-[#6E6E73] border-transparent hover:text-[#1D1D1F]'
            }`}
          >
            {t('navBiodata')}
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('terms')}
            className={`min-h-[44px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeTab === 'terms'
                ? 'text-[#1D1D1F] border-[#C81E4A]'
                : 'text-[#6E6E73] border-transparent hover:text-[#1D1D1F]'
            }`}
          >
            {t('navTerms')}
          </button>
        </nav>

        {/* Zone 3: Language switcher + Primary auth action */}
        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcherButton onClick={onOpenLanguage} />
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F2F2F7] text-xs font-medium text-[#1D1D1F] hover:bg-[#E5E5EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('signOut')}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C81E4A] text-xs font-medium text-white hover:bg-[#AE1940] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('signInGoogle')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export const MobileBottomBar: React.FC<{
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  pendingCount: number;
}> = ({ activeTab, onSelectTab, pendingCount }) => {
  const { t } = useLanguage();

  const items: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'discover', label: t('navDiscover'), icon: Compass },
    {
      id: 'connections',
      label: pendingCount > 0 ? `${t('navConnectShort')} (${pendingCount})` : t('navConnections'),
      icon: HeartHandshake,
    },
    { id: 'biodata', label: t('navBiodata'), icon: UserRound },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] pb-safe"
    >
      <div className="grid grid-cols-3 h-14 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-[#C81E4A]' : 'text-[#6E6E73]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap truncate max-w-[95%]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
