import React, { useState, useMemo } from 'react';
import {
  Film,
  Play,
  Sparkles,
  Search,
  Filter,
  Globe,
  Clock,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  PlusCircle,
  Scale,
  Shield,
  Loader2,
} from 'lucide-react';
import { LawStoryVideo, SupportedLanguage, LawItem } from '../types';
import { PREDEFINED_LAW_STORY_VIDEOS, getStoryVideoForLaw } from '../data/lawStoryVideos';
import { LAWS_DATABASE, LAW_CATEGORIES } from '../data/lawsDatabase';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';
import { requestAIGeneratedStoryVideo } from '../services/aiVideoGenerator';

interface StoryVideosHubScreenProps {
  language: SupportedLanguage;
  onPlayVideo: (video: LawStoryVideo) => void;
  onAskAi: (prompt: string) => void;
  onSelectTab: (tab: any) => void;
}

export const StoryVideosHubScreen: React.FC<StoryVideosHubScreenProps> = ({
  language,
  onPlayVideo,
  onAskAi,
  onSelectTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);

  // Combine predefined videos with auto-grounded videos for ALL laws in the database
  const allLawVideos: LawStoryVideo[] = useMemo(() => {
    const videoMap = new Map<string, LawStoryVideo>();

    // Add predefined high-detail story videos first
    for (const v of PREDEFINED_LAW_STORY_VIDEOS) {
      videoMap.set(v.lawId, v);
    }

    // Add auto-adapted videos for all other laws in LAWS_DATABASE
    for (const law of LAWS_DATABASE) {
      if (!videoMap.has(law.id)) {
        videoMap.set(law.id, getStoryVideoForLaw(law));
      }
    }

    return Array.from(videoMap.values());
  }, []);

  const filteredVideos = useMemo(() => {
    return allLawVideos.filter((v) => {
      const matchesCategory = selectedCategory === 'all' || v.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      return (
        matchesCategory &&
        (v.title.toLowerCase().includes(q) ||
          v.actName.toLowerCase().includes(q) ||
          v.sectionOrArticle.toLowerCase().includes(q) ||
          v.tagline.toLowerCase().includes(q) ||
          v.summary.toLowerCase().includes(q))
      );
    });
  }, [allLawVideos, selectedCategory, searchQuery]);

  const handleGenerateCustomVideo = async () => {
    if (!customPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const generated = await requestAIGeneratedStoryVideo({
        topic: customPrompt.trim(),
        language,
      });
      setIsGenerating(false);
      setShowCustomModal(false);
      setCustomPrompt('');
      onPlayVideo(generated);
    } catch (e) {
      setIsGenerating(false);
      alert('Could not generate video. Please try a simpler topic or check connection.');
    }
  };

  const sampleCustomPrompts = [
    'College withholding original marksheets demanding extra fees',
    'Neighbor installed high-intensity spotlight aimed at my bedroom',
    'Bank refused to refund unauthorized credit card debit',
    'Bus conductor refused to accept digital currency or UPI',
  ];

  return (
    <div className="pb-24 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#19232F] to-[#121922] text-white rounded-3xl p-5 border border-[#C89B3C]/40 shadow-md">
        <div className="flex items-center space-x-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">
          <Film className="w-4 h-4" />
          <span>Nyaya Chitra Katha • AI Story Videos</span>
        </div>
        <h2 className="font-serif-doc text-xl sm:text-2xl font-bold text-white">
          Indian Laws Explained as Story Videos
        </h2>
        <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
          Watch relatable real-life citizen stories with visual scenes and voiceover in{' '}
          <strong className="text-amber-300">8 Indian Languages</strong> (English, हिन्दी, தமிழ், తెలుగు, বাংলা, मराठी, ગુજરાતી, ಕನ್ನಡ).
        </p>

        {/* Generate Custom Video Button */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-1 text-[11px] text-white/70">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Multilingual audio narration on all videos</span>
          </div>

          <button
            onClick={() => setShowCustomModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-[#C89B3C] hover:bg-[#b58930] text-black font-bold text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create AI Story Video</span>
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#1D2A38]/40 dark:text-[#9EABB8] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search law story videos (e.g. rent deposit, women arrest, police check, 1930)..."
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

      {/* CATEGORY FILTER PILLS */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-[#2F6F6B] text-white shadow-2xs font-bold'
              : 'bg-[#FFFDF7] dark:bg-[#19232F] text-[#1D2A38]/70 dark:text-[#9EABB8] border border-[#C89B3C]/20 hover:border-[#2F6F6B]'
          }`}
        >
          All Story Videos ({allLawVideos.length})
        </button>
        {LAW_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#2F6F6B] text-white shadow-2xs font-bold'
                : 'bg-[#FFFDF7] dark:bg-[#19232F] text-[#1D2A38]/70 dark:text-[#9EABB8] border border-[#C89B3C]/20 hover:border-[#2F6F6B]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* STORY VIDEOS LIST */}
      <div className="space-y-3">
        {filteredVideos.length === 0 ? (
          <div className="text-center py-10 bg-[#FFFDF7] dark:bg-[#19232F] rounded-2xl border border-[#C89B3C]/20 p-6 space-y-3">
            <Film className="w-10 h-10 text-[#C89B3C]/50 mx-auto" />
            <p className="text-sm text-[#1D2A38]/70 dark:text-[#9EABB8]">
              No story videos found matching "{searchQuery}".
            </p>
            <button
              onClick={() => {
                setCustomPrompt(searchQuery);
                setShowCustomModal(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#2F6F6B] text-white text-xs font-semibold shadow-sm"
            >
              Generate AI Story Video for "{searchQuery}"
            </button>
          </div>
        ) : (
          filteredVideos.map((video) => (
            <div
              key={video.lawId}
              className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/30 paper-shadow hover:border-[#2F6F6B] transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] font-mono text-[11px] font-bold border border-[#C89B3C]/30">
                      {video.sectionOrArticle}
                    </span>
                    <span className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-semibold truncate max-w-[200px]">
                      {video.actName}
                    </span>
                  </div>

                  <h3 className="font-serif-doc text-base font-bold text-[#1D2A38] dark:text-[#E9EEF4] group-hover:text-[#2F6F6B] dark:group-hover:text-[#52B4AE] transition-colors leading-snug">
                    {video.title}
                  </h3>

                  <p className="text-xs text-[#8F6612] dark:text-[#E2BC65] font-medium mt-1">
                    "{video.tagline}"
                  </p>

                  <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1.5 line-clamp-2 leading-relaxed">
                    {video.summary}
                  </p>

                  {/* Badges: Scenes Count & Multilingual Audio */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px]">
                    <span className="flex items-center space-x-1 text-[#2F6F6B] dark:text-[#52B4AE] font-medium bg-[#2F6F6B]/10 dark:bg-[#52B4AE]/10 px-2 py-0.5 rounded-md">
                      <Clock className="w-3 h-3" />
                      <span>{video.scenes.length} Scenes ({video.durationEstimate})</span>
                    </span>

                    <span className="flex items-center space-x-1 text-amber-700 dark:text-amber-300 font-medium bg-amber-500/10 px-2 py-0.5 rounded-md">
                      <Globe className="w-3 h-3" />
                      <span>8 Audio Tracks</span>
                    </span>
                  </div>
                </div>

                {/* Play Action Button */}
                <button
                  onClick={() => onPlayVideo(video)}
                  className="shrink-0 p-3 rounded-2xl bg-gradient-to-br from-[#2F6F6B] to-[#20514e] text-white shadow-md hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center gap-1 group/btn"
                  title="Play Story Video"
                >
                  <Play className="w-5 h-5 fill-white group-hover/btn:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold tracking-tight">WATCH</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CUSTOM AI STORY VIDEO GENERATOR MODAL */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/40 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#2F6F6B] dark:text-[#52B4AE]">
                <Sparkles className="w-5 h-5 text-[#C89B3C]" />
                <h3 className="font-serif-doc font-bold text-lg text-[#1D2A38] dark:text-[#E9EEF4]">
                  Generate AI Story Video
                </h3>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="text-xs text-[#1D2A38]/50 dark:text-[#9EABB8] hover:text-[#1D2A38]"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] leading-relaxed">
              Describe any civic dilemma, police interaction, consumer problem, or dispute. Nyaya Saathi will generate a 3-scene animated story script with characters and multilingual voice narration!
            </p>

            <div>
              <label className="block text-xs font-bold text-[#1D2A38] dark:text-[#E9EEF4] mb-1.5">
                What situation or law would you like a story video for?
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. My landlord is refusing to return my security deposit and threatened to throw my belongings out..."
                rows={3}
                className="w-full p-3 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#121922] text-xs text-[#1D2A38] dark:text-[#E9EEF4] focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
              />
            </div>

            {/* Quick Sample Prompts */}
            <div>
              <span className="text-[10px] font-semibold text-[#1D2A38]/50 dark:text-[#9EABB8] block mb-1.5">
                Or pick an everyday scenario:
              </span>
              <div className="space-y-1">
                {sampleCustomPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCustomPrompt(p)}
                    className="w-full text-left p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[11px] text-[#1D2A38]/80 dark:text-[#CBD5E1] transition-colors truncate"
                  >
                    • {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-end space-x-2">
              <button
                onClick={() => setShowCustomModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] hover:bg-black/5"
              >
                Cancel
              </button>

              <button
                onClick={handleGenerateCustomVideo}
                disabled={isGenerating || !customPrompt.trim()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2F6F6B] to-[#20514e] text-white text-xs font-bold shadow-md hover:scale-102 active:scale-98 disabled:opacity-50 transition-all flex items-center space-x-1.5"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Directing AI Story Video...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>Generate Story Video</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
