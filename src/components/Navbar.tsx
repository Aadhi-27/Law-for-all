import React from 'react';
import { ShieldCheck, Lock, Globe, Moon, Sun, PhoneCall, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';

interface NavbarProps {
  currentLanguage: SupportedLanguage;
  onOpenLanguageModal: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isVaultUnlocked: boolean;
  onOpenHelplines: () => void;
  onSelectTab: (tab: 'home' | 'browse' | 'chat' | 'vault') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLanguage,
  onOpenLanguageModal,
  darkMode,
  onToggleDarkMode,
  isVaultUnlocked,
  onOpenHelplines,
  onSelectTab,
}) => {
  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];
  const t = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS.en;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors duration-200 bg-[#FFFDF7]/90 dark:bg-[#151D27]/90 border-[#C89B3C]/20 dark:border-[#283648]">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <button
          onClick={() => onSelectTab('home')}
          className="flex items-center space-x-2.5 text-left group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2F6F6B] to-[#1D4A47] text-white flex items-center justify-center shadow-sm border border-[#C89B3C]/40 group-hover:scale-105 transition-transform">
            <span className="font-serif-doc font-bold text-xl text-[#F7F3E8]">न्या</span>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-serif-doc font-bold text-lg tracking-tight text-[#1D2A38] dark:text-[#E9EEF4]">
                Nyaya Saathi
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-[#C89B3C]/15 text-[#976E1A] dark:text-[#E1B85D] border border-[#C89B3C]/30">
                भारत
              </span>
            </div>
            <p className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-medium leading-none mt-0.5">
              {t.appTagline}
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Helplines Button */}
          <button
            onClick={onOpenHelplines}
            aria-label="Free Legal Helplines"
            title="Free Legal Helplines"
            className="p-2 rounded-xl text-[#2F6F6B] dark:text-[#52B4AE] hover:bg-[#2F6F6B]/10 active:scale-95 transition-all flex items-center space-x-1"
          >
            <PhoneCall className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline">15100</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={onOpenLanguageModal}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border border-[#C89B3C]/30 bg-[#FFFDF7] dark:bg-[#1A2430] hover:bg-[#C89B3C]/10 dark:hover:bg-[#283648] text-[#1D2A38] dark:text-[#E9EEF4] text-xs font-medium transition-all active:scale-95 shadow-2xs"
            title="Change App Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#C89B3C]" />
            <span className="font-semibold">{currentLangObj.nativeName}</span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            aria-label="Toggle dark mode"
            className="p-2 rounded-xl text-[#1D2A38] dark:text-[#E9EEF4] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all"
            title={darkMode ? 'Switch to Light Document Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#D8A849]" /> : <Moon className="w-4 h-4 text-[#1D2A38]" />}
          </button>

          {/* Vault Lock indicator */}
          <button
            onClick={() => onSelectTab('vault')}
            title={isVaultUnlocked ? 'Secure Vault Unlocked' : 'Secure Vault Locked'}
            className={`p-2 rounded-xl transition-all active:scale-95 ${
              isVaultUnlocked
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                : 'bg-[#1D2A38]/5 text-[#1D2A38] dark:bg-white/5 dark:text-[#9EABB8]'
            }`}
          >
            {isVaultUnlocked ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
