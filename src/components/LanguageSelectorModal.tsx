import React from 'react';
import { X, Check, Globe } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  onSelectLanguage,
}) => {
  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS.en;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/30 shadow-2xl p-5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#C89B3C]/20 dark:border-[#283648]">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE]">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-doc text-lg font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
                {t.selectLanguageTitle}
              </h3>
              <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8]">
                {t.selectLanguageSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#1D2A38]/60 dark:text-[#9EABB8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Grid */}
        <div className="grid grid-cols-2 gap-2.5 py-4 max-h-[60vh] overflow-y-auto">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`flex flex-col p-3 rounded-2xl text-left border transition-all active:scale-98 ${
                  isSelected
                    ? 'border-[#2F6F6B] bg-[#2F6F6B]/10 dark:bg-[#2F6F6B]/20 text-[#1D2A38] dark:text-white shadow-2xs'
                    : 'border-[#C89B3C]/20 bg-white/60 dark:bg-[#151D27] text-[#1D2A38] dark:text-[#E9EEF4] hover:border-[#C89B3C]/60 hover:bg-[#F7F3E8]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-base font-bold tracking-tight">
                    {lang.nativeName}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-[#2F6F6B] dark:text-[#52B4AE]" />}
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-[#1D2A38]/60 dark:text-[#9EABB8]">
                  <span>{lang.name}</span>
                  <span className="text-[10px] uppercase font-mono px-1 rounded bg-black/5 dark:bg-white/5">
                    {lang.code}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#C89B3C]/20 dark:border-[#283648] text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#2F6F6B] text-white font-medium hover:bg-[#265b57] transition-all text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
