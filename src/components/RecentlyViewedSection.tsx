import React, { useState, useEffect } from 'react';
import { History, ArrowRight, Sparkles, BookOpen, Clock, ChevronRight } from 'lucide-react';
import { LawItem, SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';
import { getRecentlyViewedLaws, clearRecentlyViewedLaws } from '../services/recentlyViewed';

interface RecentlyViewedSectionProps {
  language: SupportedLanguage;
  onSelectLaw: (law: LawItem) => void;
  onAskAi: (law: LawItem) => void;
  onBrowseMore: () => void;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
  language,
  onSelectLaw,
  onAskAi,
  onBrowseMore,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;
  const [recentLaws, setRecentLaws] = useState<LawItem[]>(() => getRecentlyViewedLaws());

  // Listen to cross-component updates whenever a law is browsed in the app
  useEffect(() => {
    const handleUpdate = () => {
      setRecentLaws(getRecentlyViewedLaws());
    };

    window.addEventListener('nyaya_recent_laws_changed', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('nyaya_recent_laws_changed', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  if (recentLaws.length === 0) {
    return null;
  }

  return (
    <section className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/35 paper-shadow space-y-3.5 transition-all">
      {/* Section Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] border border-[#C89B3C]/30 flex items-center justify-center shrink-0 mt-0.5">
            <History className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-serif-doc font-bold text-base sm:text-lg text-[#1D2A38] dark:text-[#E9EEF4]">
                {t.recentlyViewedTitle}
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2F6F6B]/10 dark:bg-[#52B4AE]/15 text-[#2F6F6B] dark:text-[#52B4AE] border border-[#2F6F6B]/20">
                {recentLaws.length} {recentLaws.length === 1 ? 'law' : 'laws'}
              </span>
            </div>
            <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-0.5">
              {t.recentlyViewedSubtitle}
            </p>
          </div>
        </div>

        <button
          onClick={onBrowseMore}
          className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] hover:underline flex items-center space-x-1 shrink-0 pt-1"
        >
          <span>Browse All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* List of 3-5 Recently Viewed Laws */}
      <div className="space-y-2.5">
        {recentLaws.map((law, index) => (
          <div
            key={law.id}
            className="p-3.5 rounded-xl bg-white/80 dark:bg-[#151D27] border border-[#C89B3C]/25 hover:border-[#2F6F6B] dark:hover:border-[#52B4AE] transition-all duration-200 group paper-shadow"
          >
            {/* Badges & Recency Indicator */}
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] font-mono text-[11px] font-bold border border-[#C89B3C]/30">
                  {law.sectionOrArticle}
                </span>
                <span className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-semibold truncate max-w-[180px] sm:max-w-xs">
                  {law.actName}
                </span>
              </div>
              <span className="text-[10px] text-[#1D2A38]/40 dark:text-[#9EABB8]/50 font-medium flex items-center space-x-1 shrink-0">
                <Clock className="w-3 h-3 text-[#C89B3C]/80" />
                <span>#{index + 1} recent</span>
              </span>
            </div>

            {/* Law Title */}
            <h4
              onClick={() => onSelectLaw(law)}
              className="font-serif-doc font-bold text-sm sm:text-base text-[#1D2A38] dark:text-[#E9EEF4] group-hover:text-[#2F6F6B] dark:group-hover:text-[#52B4AE] cursor-pointer transition-colors leading-snug"
            >
              {law.title}
            </h4>

            {/* Simple snippet */}
            <p className="text-xs text-[#1D2A38]/75 dark:text-[#9EABB8] mt-1 line-clamp-2 leading-relaxed">
              {law.simpleExplanation}
            </p>

            {/* Quick Action Footer */}
            <div className="mt-3 pt-2.5 border-t border-[#C89B3C]/15 dark:border-[#283648] flex items-center justify-between gap-2">
              <button
                onClick={() => onSelectLaw(law)}
                className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] hover:underline flex items-center space-x-1 py-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.readDetails}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onAskAi(law)}
                className="px-2.5 py-1 rounded-lg bg-[#2F6F6B]/10 hover:bg-[#2F6F6B]/20 text-[#2F6F6B] dark:text-[#52B4AE] text-xs font-medium transition-colors flex items-center space-x-1"
              >
                <Sparkles className="w-3 h-3 text-[#C89B3C]" />
                <span>Ask AI</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
