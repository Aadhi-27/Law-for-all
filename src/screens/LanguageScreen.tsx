import React, { useState } from 'react';
import { Check, Shield, ArrowRight, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';

interface LanguageScreenProps {
  onLanguageSelected: (language: SupportedLanguage) => void;
  initialLanguage?: SupportedLanguage;
}

export const LanguageScreen: React.FC<LanguageScreenProps> = ({
  onLanguageSelected,
  initialLanguage = 'en',
}) => {
  const [selected, setSelected] = useState<SupportedLanguage>(initialLanguage);
  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === selected) || SUPPORTED_LANGUAGES[0];
  const t = UI_TRANSLATIONS[selected] || UI_TRANSLATIONS.en;

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 max-w-xl mx-auto">
      {/* Top Emblem & Branding */}
      <div className="pt-6 sm:pt-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2F6F6B] to-[#1D4A47] text-white shadow-md border-2 border-[#C89B3C]/50 mb-4">
          <span className="font-serif-doc font-bold text-3xl text-[#F7F3E8]">न्या</span>
        </div>

        <div className="flex items-center justify-center space-x-1.5 mb-1">
          <span className="text-xs uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] border border-[#C89B3C]/30">
            भारत सरकार विधि • Indian Law Explainer
          </span>
        </div>

        <h1 className="font-serif-doc text-3xl sm:text-4xl font-bold tracking-tight text-[#1D2A38] dark:text-[#E9EEF4]">
          Nyaya Saathi
        </h1>
        <p className="text-sm font-medium text-[#2F6F6B] dark:text-[#52B4AE] mt-1">
          {t.appTagline}
        </p>

        <div className="mt-6 p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A2430] border border-[#C89B3C]/30 paper-shadow">
          <p className="font-serif-doc font-semibold text-base text-[#1D2A38] dark:text-[#E9EEF4]">
            {t.selectLanguageTitle}
          </p>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-0.5">
            {t.selectLanguageSubtitle}
          </p>
        </div>
      </div>

      {/* Language Selection Grid */}
      <div className="grid grid-cols-2 gap-3 my-6">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => setSelected(lang.code)}
              className={`flex flex-col p-3.5 rounded-2xl text-left border-2 transition-all active:scale-98 relative ${
                isSelected
                  ? 'border-[#2F6F6B] bg-[#2F6F6B]/10 dark:bg-[#2F6F6B]/25 shadow-sm'
                  : 'border-[#C89B3C]/25 bg-[#FFFDF7] dark:bg-[#19232F] hover:border-[#C89B3C]/60 hover:bg-[#F9F5EC]'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-lg font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
                  {lang.nativeName}
                </span>
                {isSelected ? (
                  <div className="w-5 h-5 rounded-full bg-[#2F6F6B] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                ) : (
                  <span className="text-xs text-[#1D2A38]/40 dark:text-[#9EABB8]/60 font-mono">
                    {lang.code}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-1 text-xs text-[#1D2A38]/70 dark:text-[#9EABB8]">
                <span>{lang.name}</span>
                <span className="text-[10px] text-[#2F6F6B] dark:text-[#52B4AE] font-medium">
                  {lang.script}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Continue Action */}
      <div className="pb-6">
        <button
          onClick={() => onLanguageSelected(selected)}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#2F6F6B] to-[#255955] hover:from-[#265b57] hover:to-[#1e4845] text-white font-bold text-base shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center space-x-2"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-[11px] text-center text-[#1D2A38]/60 dark:text-[#9EABB8] mt-3">
          You can change the language anytime from the top bar.
        </p>
      </div>
    </div>
  );
};
