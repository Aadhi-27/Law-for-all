import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Filter,
  BookOpen,
  Scale,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { LawCategory, LawItem, SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';
import { LAWS_DATABASE, LAW_CATEGORIES } from '../data/lawsDatabase';
import { LegalDisclaimerBanner } from '../components/LegalDisclaimerBanner';
import { recordLawView } from '../services/recentlyViewed';

interface BrowseLawsScreenProps {
  language: SupportedLanguage;
  initialCategory?: string;
  targetLawId?: string;
  onClearTargetLawId?: () => void;
  onAskAiAboutLaw: (law: LawItem) => void;
  onOpenHelplines: () => void;
}

export const BrowseLawsScreen: React.FC<BrowseLawsScreenProps> = ({
  language,
  initialCategory,
  targetLawId,
  onClearTargetLawId,
  onAskAiAboutLaw,
  onOpenHelplines,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [expandedLawId, setExpandedLawId] = useState<string | null>(targetLawId || null);
  const [viewModeMap, setViewModeMap] = useState<Record<string, 'simple' | 'original'>>({});

  // Handle targetLawId passed when navigating from Recently Viewed or Featured section
  useEffect(() => {
    if (targetLawId) {
      const targetLaw = LAWS_DATABASE.find((l) => l.id === targetLawId);
      if (targetLaw) {
        // Ensure category doesn't filter it out
        if (selectedCategory !== 'all' && selectedCategory !== targetLaw.category) {
          setSelectedCategory('all');
        }
        setExpandedLawId(targetLawId);
        recordLawView(targetLawId);

        // Smooth scroll to card
        setTimeout(() => {
          const el = document.getElementById(`law-card-${targetLawId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          if (onClearTargetLawId) onClearTargetLawId();
        }, 150);
      }
    }
  }, [targetLawId]);

  const filteredLaws = useMemo(() => {
    return LAWS_DATABASE.filter((law) => {
      const matchesCategory =
        selectedCategory === 'all' || law.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        law.title.toLowerCase().includes(q) ||
        law.actName.toLowerCase().includes(q) ||
        law.sectionOrArticle.toLowerCase().includes(q) ||
        law.simpleExplanation.toLowerCase().includes(q) ||
        law.practicalExample.toLowerCase().includes(q) ||
        law.keyRights.some((k) => k.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedLawId((curr) => {
      const next = curr === id ? null : id;
      if (next) {
        recordLawView(next);
      }
      return next;
    });
  };

  const handleAskAi = (law: LawItem) => {
    recordLawView(law.id);
    onAskAiAboutLaw(law);
  };

  const toggleViewMode = (id: string, mode: 'simple' | 'original') => {
    setViewModeMap((prev) => ({ ...prev, [id]: mode }));
  };

  return (
    <div className="pb-24 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 mb-1">
          <BookOpen className="w-5 h-5 text-[#2F6F6B] dark:text-[#52B4AE]" />
          <h2 className="font-serif-doc text-2xl font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
            {t.browseLawsTitle}
          </h2>
        </div>
        <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8]">
          {t.browseLawsSubtitle}
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#1D2A38]/40 dark:text-[#9EABB8] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#C89B3C]/30 bg-[#FFFDF7] dark:bg-[#19232F] text-sm text-[#1D2A38] dark:text-[#E9EEF4] placeholder-[#1D2A38]/40 dark:placeholder-[#9EABB8]/60 focus:outline-none focus:ring-2 focus:ring-[#2F6F6B] shadow-2xs"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#1D2A38]/50 dark:text-[#9EABB8] hover:text-[#1D2A38]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
            selectedCategory === 'all'
              ? 'bg-[#2F6F6B] text-white shadow-sm'
              : 'bg-[#FFFDF7] dark:bg-[#19232F] text-[#1D2A38]/80 dark:text-[#9EABB8] border border-[#C89B3C]/25 hover:bg-[#F7F3E8]'
          }`}
        >
          {t.filterAll} ({LAWS_DATABASE.length})
        </button>

        {LAW_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
              selectedCategory === cat.id
                ? 'bg-[#2F6F6B] text-white shadow-sm'
                : 'bg-[#FFFDF7] dark:bg-[#19232F] text-[#1D2A38]/80 dark:text-[#9EABB8] border border-[#C89B3C]/25 hover:bg-[#F7F3E8]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Persistent Disclaimer */}
      <LegalDisclaimerBanner language={language} onOpenHelplines={onOpenHelplines} />

      {/* Laws List */}
      <div className="space-y-3">
        {filteredLaws.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-3xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/30">
            <HelpCircle className="w-10 h-10 text-[#C89B3C] mx-auto mb-2 opacity-80" />
            <h4 className="font-serif-doc font-bold text-base text-[#1D2A38] dark:text-[#E9EEF4]">
              No matching laws found
            </h4>
            <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1 max-w-sm mx-auto">
              Try searching different terms like "bail", "cheque", "wages", "cyber", or ask our AI assistant directly.
            </p>
          </div>
        ) : (
          filteredLaws.map((law) => {
            const isExpanded = expandedLawId === law.id;
            const currentMode = viewModeMap[law.id] || 'simple';

            return (
              <div
                key={law.id}
                id={`law-card-${law.id}`}
                className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-2xl border border-[#C89B3C]/30 paper-shadow overflow-hidden transition-all duration-200"
              >
                {/* Law Card Header */}
                <div
                  onClick={() => toggleExpand(law.id)}
                  className="p-4 cursor-pointer hover:bg-black/2 dark:hover:bg-white/2 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] font-mono text-[11px] font-bold border border-[#C89B3C]/30">
                        {law.sectionOrArticle}
                      </span>
                      <span className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-semibold truncate max-w-[200px]">
                        {law.actName}
                      </span>
                    </div>

                    <h3 className="font-serif-doc text-base font-bold text-[#1D2A38] dark:text-[#E9EEF4] leading-snug">
                      {law.title}
                    </h3>

                    {/* Brief snippet preview if collapsed */}
                    {!isExpanded && (
                      <p className="text-xs text-[#1D2A38]/75 dark:text-[#9EABB8] mt-1 line-clamp-2 leading-relaxed">
                        {law.simpleExplanation}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 p-1 text-[#1D2A38]/40 dark:text-[#9EABB8]">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#C89B3C]/15 dark:border-[#283648] space-y-3.5">
                    {/* Source Document Citation */}
                    {law.sourceDoc && (
                      <div className="text-[10px] text-[#2F6F6B] dark:text-[#52B4AE] font-mono flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        <span>Source: {law.sourceDoc}</span>
                      </div>
                    )}

                    {/* Toggle: Simple Citizen Explanation vs Original Bare Act */}
                    <div className="flex rounded-xl p-1 bg-[#F7F3E8] dark:bg-[#151D27] border border-[#C89B3C]/20 text-xs">
                      <button
                        onClick={() => toggleViewMode(law.id, 'simple')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition-all ${
                          currentMode === 'simple'
                            ? 'bg-[#2F6F6B] text-white shadow-2xs font-bold'
                            : 'text-[#1D2A38]/70 dark:text-[#9EABB8] hover:text-[#1D2A38]'
                        }`}
                      >
                        {t.simpleExplanationTab}
                      </button>
                      <button
                        onClick={() => toggleViewMode(law.id, 'original')}
                        className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition-all ${
                          currentMode === 'original'
                            ? 'bg-[#C89B3C] text-white shadow-2xs font-bold'
                            : 'text-[#1D2A38]/70 dark:text-[#9EABB8] hover:text-[#1D2A38]'
                        }`}
                      >
                        {t.originalTextTab}
                      </button>
                    </div>

                    {/* Mode Content */}
                    {currentMode === 'simple' ? (
                      <div className="space-y-2.5">
                        <p className="text-xs text-[#1D2A38] dark:text-[#E9EEF4] leading-relaxed">
                          {law.simpleExplanation}
                        </p>

                        {/* Practical Scenario */}
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-[#1e2936] border border-amber-200/60 dark:border-amber-900/40 text-xs">
                          <strong className="block text-[#8C6415] dark:text-[#F3CD74] mb-1 font-semibold">
                            {t.practicalExample}:
                          </strong>
                          <p className="text-[#1D2A38]/90 dark:text-[#CBD5E1]">
                            {law.practicalExample}
                          </p>
                        </div>

                        {/* Actionable Steps */}
                        {law.whatYouShouldDo && law.whatYouShouldDo.length > 0 && (
                          <div className="space-y-1 text-xs">
                            <span className="font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
                              {t.whatYouShouldDo}:
                            </span>
                            <ul className="space-y-1 pl-1 text-[#1D2A38]/80 dark:text-[#CBD5E1]">
                              {law.whatYouShouldDo.map((step, sIdx) => (
                                <li key={sIdx} className="flex items-start space-x-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6F6B] dark:text-[#52B4AE] shrink-0 mt-0.5" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-[#F7F3E8]/80 dark:bg-[#151D27] border border-[#C89B3C]/30 text-xs font-serif leading-relaxed text-[#1D2A38] dark:text-[#CBD5E1]">
                        <p className="italic">"{law.originalTextSnippet}"</p>
                      </div>
                    )}

                    {/* Key Rights Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {law.keyRights.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#1D2A38]/5 dark:bg-white/5 text-[#1D2A38]/70 dark:text-[#9EABB8] border border-black/5 dark:border-white/5 font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Bottom Action: Ask AI about this law */}
                    <div className="pt-2 flex items-center justify-between border-t border-[#C89B3C]/15">
                      {law.helpline ? (
                        <a
                          href={`tel:${law.helpline}`}
                          className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] flex items-center space-x-1 hover:underline"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Helpline: {law.helpline}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#1D2A38]/40 dark:text-[#9EABB8]/40">
                          Law ID: {law.id}
                        </span>
                      )}

                      <button
                        onClick={() => handleAskAi(law)}
                        className="px-3 py-1.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] text-white text-xs font-semibold shadow-2xs active:scale-95 transition-all flex items-center space-x-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
                        <span>{t.askAiAboutThis}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
