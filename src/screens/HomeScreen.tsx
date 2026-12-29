import React from 'react';
import {
  BookOpen,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  HelpCircle,
  Scale,
  Sparkles,
  PhoneCall,
  CheckCircle,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { ActiveTab, SupportedLanguage, UserSession, LawItem } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';
import { LAW_CATEGORIES, LAWS_DATABASE } from '../data/lawsDatabase';
import { LegalDisclaimerBanner } from '../components/LegalDisclaimerBanner';
import { AvatarFace } from '../components/AvatarFace';
import { RecentlyViewedSection } from '../components/RecentlyViewedSection';

interface HomeScreenProps {
  userSession: UserSession;
  language: SupportedLanguage;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectCategory: (category: string) => void;
  onSelectPrompt: (prompt: string) => void;
  onOpenHelplines: () => void;
  isVaultUnlocked: boolean;
  onSelectLaw?: (law: LawItem) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  userSession,
  language,
  onSelectTab,
  onSelectCategory,
  onSelectPrompt,
  onOpenHelplines,
  isVaultUnlocked,
  onSelectLaw,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  // Daily featured article (Article 21 or 39A or 22)
  const featuredArticle = LAWS_DATABASE.find((item) => item.id === 'const_art_21') || LAWS_DATABASE[0];

  const commonQuestions = [
    {
      q: 'Can police check my phone during routine vehicle check?',
      tag: 'Digital Rights',
    },
    {
      q: 'Landlord refuses to return security deposit after 30 days',
      tag: 'Tenant Law',
    },
    {
      q: 'Can a woman be arrested after sunset in India?',
      tag: "Women's Safety",
    },
    {
      q: 'Lost money in UPI phishing scam, what to do right now?',
      tag: 'Cyber Fraud',
    },
    {
      q: 'How to apply for free government lawyer under Article 39A?',
      tag: 'Free Legal Aid',
    },
  ];

  return (
    <div className="pb-24 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Welcome Citizen Header with Companion Avatar */}
      <div className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl p-5 border border-[#C89B3C]/30 paper-shadow flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1.5 mb-1">
            <span className="text-[11px] font-semibold text-[#2F6F6B] dark:text-[#52B4AE]">
              नमस्ते • வணக்கம் • Welcome, {userSession.username || 'Citizen'}
            </span>
          </div>
          <h2 className="font-serif-doc text-xl sm:text-2xl font-bold text-[#1D2A38] dark:text-[#E9EEF4] leading-snug">
            How can Nyaya Saathi help you today?
          </h2>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1 line-clamp-2">
            Indian laws and constitutional rights explained simply in your regional language.
          </p>
        </div>

        <div className="shrink-0">
          <AvatarFace
            isSpeaking={false}
            size="sm"
            onClickAvatar={() => onSelectTab('chat')}
          />
        </div>
      </div>

      {/* 3 CORE PILLARS / SCREENS AS REQUESTED */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* 1. Browse Laws */}
        <button
          onClick={() => onSelectTab('browse')}
          className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border-2 border-[#C89B3C]/30 hover:border-[#2F6F6B] dark:hover:border-[#52B4AE] text-left transition-all active:scale-98 group paper-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-serif-doc font-bold text-base text-[#1D2A38] dark:text-[#E9EEF4]">
              {t.navBrowse}
            </h3>
            <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1">
              Section-wise & Act-wise plain explanations
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] mt-4">
            <span>Explore 8 Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* 2. Ask AI */}
        <button
          onClick={() => onSelectTab('chat')}
          className="p-4 rounded-2xl bg-gradient-to-br from-[#2F6F6B] to-[#20514e] text-white text-left transition-all active:scale-98 group shadow-md flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-white/15 text-[#F7F3E8] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-serif-doc font-bold text-base text-white flex items-center gap-1.5">
              <span>{t.navAskAI}</span>
              <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
            </h3>
            <p className="text-xs text-white/80 mt-1">
              Conversational assistant with voice narration
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-semibold text-[#F7F3E8] mt-4">
            <span>Ask in Your Language</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* 3. Secure Vault */}
        <button
          onClick={() => onSelectTab('vault')}
          className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border-2 border-[#C89B3C]/30 hover:border-[#2F6F6B] dark:hover:border-[#52B4AE] text-left transition-all active:scale-98 group paper-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif-doc font-bold text-base text-[#1D2A38] dark:text-[#E9EEF4] flex items-center gap-1.5">
              <span>{t.navVault}</span>
              {isVaultUnlocked ? (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-sans">
                  Unlocked
                </span>
              ) : (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 text-neutral-600 dark:text-neutral-400 font-sans">
                  Locked
                </span>
              )}
            </h3>
            <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1">
              Client-side AES-256 encrypted notes & documents
            </p>
          </div>
          <div className="flex items-center space-x-1 text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] mt-4">
            <span>Biometric Protected</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      {/* Persistent Disclaimer Banner */}
      <LegalDisclaimerBanner language={language} onOpenHelplines={onOpenHelplines} />

      {/* RECENTLY VIEWED LAWS SECTION */}
      <RecentlyViewedSection
        language={language}
        onSelectLaw={(law) => {
          if (onSelectLaw) {
            onSelectLaw(law);
          } else {
            onSelectTab('browse');
          }
        }}
        onAskAi={(law) => {
          onSelectPrompt(
            `Can you explain ${law.sectionOrArticle} (${law.title}) under ${law.actName} in simple words with a practical real-life example?`
          );
          onSelectTab('chat');
        }}
        onBrowseMore={() => onSelectTab('browse')}
      />

      {/* Featured Constitutional Provision of the Day */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/40 paper-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-md bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] border border-[#C89B3C]/30">
            {t.constitutionalSnippetTag}
          </span>
          <span className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE]">
            {featuredArticle.sectionOrArticle}
          </span>
        </div>

        <h4 className="font-serif-doc font-bold text-lg text-[#1D2A38] dark:text-[#E9EEF4]">
          {featuredArticle.title}
        </h4>

        <blockquote className="my-2 pl-3 border-l-2 border-[#C89B3C] text-xs italic text-[#1D2A38]/80 dark:text-[#CBD5E1]">
          "{featuredArticle.originalTextSnippet}"
        </blockquote>

        <p className="text-xs text-[#1D2A38]/90 dark:text-[#E9EEF4] leading-relaxed">
          {featuredArticle.simpleExplanation}
        </p>

        <div className="mt-3 pt-3 border-t border-[#C89B3C]/20 flex items-center justify-between">
          <button
            onClick={() => {
              if (onSelectLaw) {
                onSelectLaw(featuredArticle);
              } else {
                onSelectTab('browse');
              }
            }}
            className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] hover:underline flex items-center space-x-1"
          >
            <span>Read full section details</span>
            <ArrowRight className="w-3 h-3" />
          </button>

          <button
            onClick={() => {
              onSelectPrompt(`Explain ${featuredArticle.sectionOrArticle} (${featuredArticle.title}) and how it protects citizens in real life.`);
              onSelectTab('chat');
            }}
            className="px-2.5 py-1 rounded-lg bg-[#2F6F6B]/10 hover:bg-[#2F6F6B]/20 text-[#2F6F6B] dark:text-[#52B4AE] text-xs font-medium transition-colors"
          >
            Ask AI about this
          </button>
        </div>
      </div>

      {/* Common Citizen Questions (One-tap prompts to AI) */}
      <div className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/25 paper-shadow">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-serif-doc font-bold text-sm text-[#1D2A38] dark:text-[#E9EEF4] flex items-center space-x-1.5">
            <HelpCircle className="w-4 h-4 text-[#C89B3C]" />
            <span>Frequent Citizen Questions</span>
          </h4>
          <span className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-semibold">
            One-tap AI answers
          </span>
        </div>

        <div className="space-y-2">
          {commonQuestions.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                onSelectPrompt(item.q);
                onSelectTab('chat');
              }}
              className="w-full p-2.5 rounded-xl border border-[#C89B3C]/20 bg-white/70 dark:bg-[#151D27] hover:border-[#2F6F6B] hover:bg-[#F7F3E8] dark:hover:bg-[#1f2b3a] text-left transition-all flex items-center justify-between group active:scale-98"
            >
              <div className="pr-2">
                <p className="text-xs font-medium text-[#1D2A38] dark:text-[#E9EEF4] group-hover:text-[#2F6F6B] dark:group-hover:text-[#52B4AE] transition-colors">
                  {item.q}
                </p>
                <span className="text-[10px] text-[#1D2A38]/50 dark:text-[#9EABB8]/60 mt-0.5 inline-block">
                  {item.tag}
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#C89B3C] group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Quick Category Browser Shortcuts */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-serif-doc font-bold text-sm text-[#1D2A38] dark:text-[#E9EEF4]">
            Browse by Topic
          </h4>
          <button
            onClick={() => onSelectTab('browse')}
            className="text-xs text-[#2F6F6B] dark:text-[#52B4AE] font-semibold hover:underline"
          >
            View All
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LAW_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                onSelectTab('browse');
              }}
              className="p-3 rounded-xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/25 hover:border-[#2F6F6B] text-left transition-all active:scale-98 shadow-2xs"
            >
              <span className="text-xs font-bold text-[#1D2A38] dark:text-[#E9EEF4] block truncate">
                {cat.label}
              </span>
              <span className="text-[10px] text-[#2F6F6B] dark:text-[#52B4AE] mt-0.5 block">
                {cat.count} articles
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
