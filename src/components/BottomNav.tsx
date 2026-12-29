import React from 'react';
import { Home, BookOpen, Film, MessageSquare, ShieldCheck } from 'lucide-react';
import { ActiveTab, SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  currentLanguage: SupportedLanguage;
  isVaultUnlocked: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  currentLanguage,
  isVaultUnlocked,
}) => {
  const t = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS.en;

  const tabs: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'browse', label: t.navBrowse, icon: BookOpen },
    { id: 'videos', label: t.navVideos || 'Videos', icon: Film },
    { id: 'chat', label: t.navAskAI, icon: MessageSquare },
    { id: 'vault', label: t.navVault, icon: ShieldCheck },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF7]/95 dark:bg-[#151D27]/95 backdrop-blur-md border-t border-[#C89B3C]/25 dark:border-[#283648] safe-area-bottom shadow-lg">
      <div className="max-w-2xl mx-auto px-2 py-1.5 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[48px] ${
                isActive
                  ? 'text-[#2F6F6B] dark:text-[#52B4AE] font-semibold'
                  : 'text-[#1D2A38]/60 dark:text-[#9EABB8] hover:text-[#1D2A38] dark:hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'}`} />
                {tab.id === 'vault' && isVaultUnlocked && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#151D27]" />
                )}
                {tab.id === 'chat' && isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#C89B3C] animate-ping" />
                )}
              </div>
              <span className="text-[11px] mt-1 tracking-tight truncate max-w-[70px]">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-0.5 rounded-full bg-[#2F6F6B] dark:bg-[#52B4AE]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
