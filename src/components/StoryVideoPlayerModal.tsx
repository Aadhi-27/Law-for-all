import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  SkipForward,
  SkipBack,
  X,
  Sparkles,
  ShieldCheck,
  PhoneCall,
  Scale,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Globe,
  Sliders,
  Share2,
} from 'lucide-react';
import { LawStoryVideo, LawStoryScene, SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';
import { videoSpeechNarrator, videoSoundEffects } from '../services/videoAudioService';

interface StoryVideoPlayerModalProps {
  video: LawStoryVideo;
  initialLanguage: SupportedLanguage;
  onClose: () => void;
  onAskAi: (prompt: string) => void;
  onSaveToVault?: (title: string, content: string) => void;
}

export const StoryVideoPlayerModal: React.FC<StoryVideoPlayerModalProps> = ({
  video,
  initialLanguage,
  onClose,
  onAskAi,
  onSaveToVault,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(initialLanguage);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [soundFxEnabled, setSoundFxEnabled] = useState<boolean>(true);
  const [hasSavedToVault, setHasSavedToVault] = useState<boolean>(false);
  const [sceneProgress, setSceneProgress] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const progressTimerRef = useRef<number | null>(null);

  const currentScene: LawStoryScene = video.scenes[currentSceneIndex] || video.scenes[0];
  const isLastScene = currentSceneIndex === video.scenes.length - 1;

  // Speak the scene narration whenever scene or language changes, or play state toggles
  useEffect(() => {
    if (!isPlaying) {
      videoSpeechNarrator.pause();
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      return;
    }

    // Play scene transition chime
    if (soundFxEnabled) {
      if (isLastScene) {
        videoSoundEffects.playJusticeChime();
      } else {
        videoSoundEffects.playSceneChime();
      }
    }

    const narrationText =
      currentScene.narration[selectedLanguage] ||
      currentScene.narration.en ||
      currentScene.dialogue;

    // Reset progress
    setSceneProgress(0);
    const estimatedDurationMs = Math.max(7000, narrationText.length * 75);
    const intervalMs = 100;
    const increment = (intervalMs / estimatedDurationMs) * 100;

    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    progressTimerRef.current = window.setInterval(() => {
      setSceneProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return Math.min(100, prev + increment);
      });
    }, intervalMs);

    if (!isMuted) {
      videoSpeechNarrator.speak({
        text: narrationText,
        language: selectedLanguage,
        rate: playbackSpeed,
        onStart: () => {
          setIsPlaying(true);
        },
        onEnd: () => {
          setSceneProgress(100);
          if (progressTimerRef.current) clearInterval(progressTimerRef.current);

          // Auto-advance to next scene after brief pause if not last scene
          if (currentSceneIndex < video.scenes.length - 1) {
            setTimeout(() => {
              setCurrentSceneIndex((prev) => prev + 1);
            }, 1200);
          } else {
            setIsPlaying(false);
          }
        },
        onError: () => {
          // If speech synthesis errors out or is unsupported, still animate progress
          setTimeout(() => {
            if (currentSceneIndex < video.scenes.length - 1) {
              setCurrentSceneIndex((prev) => prev + 1);
            } else {
              setIsPlaying(false);
            }
          }, 4000);
        },
      });
    }

    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [currentSceneIndex, selectedLanguage, isPlaying, isMuted, playbackSpeed]);

  // Clean up speech synthesis when unmounting
  useEffect(() => {
    return () => {
      videoSpeechNarrator.stop();
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      videoSpeechNarrator.pause();
      setIsPlaying(false);
    } else {
      if (sceneProgress >= 100 && isLastScene) {
        // Replay from beginning
        setCurrentSceneIndex(0);
        setSceneProgress(0);
      }
      setIsPlaying(true);
    }
  };

  const handleNextScene = () => {
    if (currentSceneIndex < video.scenes.length - 1) {
      videoSpeechNarrator.stop();
      setCurrentSceneIndex((prev) => prev + 1);
      setIsPlaying(true);
    }
  };

  const handlePrevScene = () => {
    if (currentSceneIndex > 0) {
      videoSpeechNarrator.stop();
      setCurrentSceneIndex((prev) => prev - 1);
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    videoSpeechNarrator.stop();
    setCurrentSceneIndex(0);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleSaveTakeaways = () => {
    if (onSaveToVault) {
      const summaryText = `CITIZEN LEGAL STORY TAKEAWAY: ${video.title}\nAct: ${video.actName} (${video.sectionOrArticle})\n\nKey Protections:\n${video.keyTakeaways.map((t) => `• ${t}`).join('\n')}\n\nSummary:\n${video.summary}`;
      onSaveToVault(`${video.title} - Legal Rights`, summaryText);
      setHasSavedToVault(true);
    }
  };

  // Visual backdrops
  const getSettingStyle = (setting: string) => {
    switch (setting) {
      case 'courtroom':
        return 'from-amber-950 via-[#1A2634] to-[#0D1520]';
      case 'police_station':
        return 'from-slate-900 via-[#1D2A3A] to-[#121A24]';
      case 'traffic':
        return 'from-emerald-950 via-[#132B29] to-[#0A1A18]';
      case 'apartment':
        return 'from-stone-900 via-[#2A231C] to-[#171410]';
      case 'cyber_desk':
        return 'from-cyan-950 via-[#0C222E] to-[#07131A]';
      case 'market':
        return 'from-orange-950 via-[#2B1B15] to-[#140D0A]';
      case 'office':
        return 'from-blue-950 via-[#182635] to-[#0C141D]';
      default:
        return 'from-neutral-900 via-[#1B2430] to-[#0E151E]';
    }
  };

  // Character Avatar Visualizer
  const renderCharacterVisual = (type: string, role: string) => {
    switch (type) {
      case 'police':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-800 border-2 border-amber-400/60 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              👮
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-blue-900 text-[10px] text-white font-mono font-bold uppercase tracking-wider border border-blue-400">
                Police
              </span>
            </div>
            <span className="text-xs font-semibold text-amber-200 mt-2">{role}</span>
          </div>
        );
      case 'judge':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-neutral-900 border-2 border-amber-400 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              ⚖️
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-neutral-950 text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider border border-amber-500">
                Judge
              </span>
            </div>
            <span className="text-xs font-semibold text-amber-300 mt-2">{role}</span>
          </div>
        );
      case 'advocate':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-teal-950 border-2 border-emerald-400 shadow-lg flex items-center justify-center text-3xl sm:text-4xl animate-pulse">
              🛡️
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-teal-900 text-[10px] text-emerald-300 font-mono font-bold uppercase tracking-wider border border-emerald-400">
                Legal Guide
              </span>
            </div>
            <span className="text-xs font-semibold text-emerald-300 mt-2">{role}</span>
          </div>
        );
      case 'citizen_female':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-rose-950/80 border-2 border-rose-400/80 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              👩
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-rose-900 text-[10px] text-rose-200 font-mono font-bold uppercase tracking-wider border border-rose-400">
                Citizen
              </span>
            </div>
            <span className="text-xs font-semibold text-rose-200 mt-2">{role}</span>
          </div>
        );
      case 'landlord':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-amber-950 border-2 border-orange-500 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              🧔
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-orange-950 text-[10px] text-orange-300 font-mono font-bold uppercase tracking-wider border border-orange-500">
                Landlord
              </span>
            </div>
            <span className="text-xs font-semibold text-orange-300 mt-2">{role}</span>
          </div>
        );
      case 'scammer':
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-red-950 border-2 border-red-500 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              🎭
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-red-950 text-[10px] text-red-300 font-mono font-bold uppercase tracking-wider border border-red-500">
                Fraudster
              </span>
            </div>
            <span className="text-xs font-semibold text-red-300 mt-2">{role}</span>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-cyan-950 border-2 border-cyan-400/80 shadow-lg flex items-center justify-center text-3xl sm:text-4xl">
              🧑
              <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-cyan-900 text-[10px] text-cyan-200 font-mono font-bold uppercase tracking-wider border border-cyan-400">
                Citizen
              </span>
            </div>
            <span className="text-xs font-semibold text-cyan-200 mt-2">{role}</span>
          </div>
        );
    }
  };

  const currentNarrationText =
    currentScene.narration[selectedLanguage] ||
    currentScene.narration.en ||
    currentScene.dialogue;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fadeIn">
      <div
        ref={containerRef}
        className={`w-full max-w-3xl bg-[#121922] text-[#E9EEF4] rounded-3xl border border-[#C89B3C]/40 shadow-2xl overflow-hidden flex flex-col ${
          isFullscreen ? 'fixed inset-0 max-w-none rounded-none z-50' : 'max-h-[92vh]'
        }`}
      >
        {/* Top Header Bar */}
        <div className="px-4 py-3 bg-[#151D27] border-b border-[#C89B3C]/20 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-[#C89B3C]/20 text-[#E2BC65] font-mono text-[11px] font-bold border border-[#C89B3C]/40 shrink-0">
              AI Story Video
            </span>
            <h3 className="font-serif-doc text-sm sm:text-base font-bold text-white truncate">
              {video.title}
            </h3>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MULTILINGUAL AUDIO LANGUAGE SELECTOR BAR */}
        <div className="px-4 py-2 bg-[#0E151E] border-b border-white/10 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-1.5 text-xs text-amber-300 font-semibold shrink-0">
            <Globe className="w-3.5 h-3.5" />
            <span>Audio Track:</span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto py-0.5 no-scrollbar">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = selectedLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1 ${
                    isSelected
                      ? 'bg-[#C89B3C] text-black font-bold shadow-sm scale-105'
                      : 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/10'
                  }`}
                >
                  <span>{lang.nativeName}</span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-black ml-1 animate-pulse" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 16:9 CINEMATIC ANIMATED VIDEO VIEWPORT */}
        <div
          className={`relative w-full aspect-video bg-gradient-to-b ${getSettingStyle(
            currentScene.visualSetting
          )} flex flex-col justify-between p-4 sm:p-6 overflow-hidden select-none`}
        >
          {/* Top Status & Legal Provision Badge */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-amber-300 text-xs font-mono font-bold border border-amber-400/40 shadow-sm flex items-center space-x-1">
                <Scale className="w-3 h-3 text-amber-400" />
                <span>{currentScene.legalBadge}</span>
              </span>
              <span className="text-[11px] text-white/70 font-mono hidden sm:inline-block">
                Scene {currentSceneIndex + 1}/{video.scenes.length}
              </span>
            </div>

            {/* Speaking Wave Indicator */}
            {isPlaying && !isMuted && (
              <div className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-[11px] font-semibold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Audio Narrating ({selectedLanguage.toUpperCase()})</span>
              </div>
            )}
          </div>

          {/* Center Stage: Character & Story Dialogue Bubble */}
          <div className="flex flex-col items-center justify-center my-auto z-10 space-y-3">
            {/* Visual Character Vignette */}
            <div className="transform transition-transform duration-300 hover:scale-105">
              {renderCharacterVisual(currentScene.characterType, currentScene.characterRole)}
            </div>

            {/* Cinematic Spoken Dialogue Card */}
            <div className="max-w-xl w-full p-3.5 sm:p-4 rounded-2xl bg-black/75 backdrop-blur-md border border-amber-400/30 shadow-xl text-center">
              <p className="text-sm sm:text-base font-serif italic text-amber-100 font-medium leading-relaxed">
                {currentScene.dialogue}
              </p>
              <div className="text-[10px] text-white/50 mt-1 font-mono uppercase tracking-wider">
                {currentScene.settingDescription}
              </div>
            </div>
          </div>

          {/* Bottom Subtitle / Closed Caption Area */}
          {showSubtitles && (
            <div className="z-10 mt-auto">
              <div className="p-2.5 rounded-xl bg-black/85 backdrop-blur-md border border-white/15 text-center">
                <p className="text-xs sm:text-sm font-medium text-white leading-relaxed">
                  {currentNarrationText}
                </p>
              </div>
            </div>
          )}

          {/* Scenery Ambient Light Vignette Overlay */}
          <div className="absolute inset-0 pointer-events-none bg-radial from-transparent via-black/20 to-black/80" />
        </div>

        {/* TIMELINE PROGRESS SCRUBBER & SCENE MARKERS */}
        <div className="px-4 pt-3 pb-2 bg-[#151D27] border-t border-white/10 space-y-2">
          {/* Progress Bar with markers */}
          <div className="relative w-full h-2 rounded-full bg-white/15 overflow-hidden cursor-pointer">
            <div
              className="h-full bg-gradient-to-r from-[#2F6F6B] via-[#C89B3C] to-amber-300 transition-all duration-150"
              style={{ width: `${sceneProgress}%` }}
            />
          </div>

          {/* Scene Stepper Navigation */}
          <div className="flex items-center justify-between gap-1">
            {video.scenes.map((scene, idx) => {
              const isCurrent = idx === currentSceneIndex;
              const isPast = idx < currentSceneIndex;
              return (
                <button
                  key={scene.id}
                  onClick={() => {
                    videoSpeechNarrator.stop();
                    setCurrentSceneIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`flex-1 py-1 px-1.5 rounded-lg text-xs transition-all text-center truncate ${
                    isCurrent
                      ? 'bg-[#C89B3C]/20 text-[#E2BC65] font-bold border border-[#C89B3C]'
                      : isPast
                      ? 'text-white/80 hover:bg-white/5'
                      : 'text-white/40 hover:bg-white/5'
                  }`}
                >
                  <span className="font-mono">{idx + 1}. </span>
                  <span className="hidden sm:inline">{scene.title.split(':')[1] || scene.title}</span>
                  <span className="sm:hidden">Scene {idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* VIDEO PLAYBACK CONTROLS */}
        <div className="px-4 py-3 bg-[#121922] border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
          {/* Left Controls: Prev, Play/Pause, Next, Restart */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrevScene}
              disabled={currentSceneIndex === 0}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white transition-colors"
              title="Previous Scene"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={handleTogglePlay}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2F6F6B] to-[#20514e] hover:from-[#265b57] hover:to-[#1a4441] text-white font-bold text-xs flex items-center space-x-1.5 shadow-md active:scale-95 transition-all"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isPlaying ? 'Pause' : isLastScene && sceneProgress >= 100 ? 'Replay' : 'Play'}</span>
            </button>

            <button
              onClick={handleNextScene}
              disabled={currentSceneIndex === video.scenes.length - 1}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white transition-colors"
              title="Next Scene"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              onClick={handleRestart}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
              title="Restart Video"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Right Controls: Speed, Subtitles, Sound FX, Volume */}
          <div className="flex items-center space-x-2">
            {/* Speed Selector */}
            <button
              onClick={() => {
                const speeds = [0.85, 1.0, 1.25];
                const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
                setPlaybackSpeed(speeds[nextIdx]);
              }}
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/80 font-mono transition-colors"
              title="Playback Speed"
            >
              {playbackSpeed}x
            </button>

            {/* Subtitles Toggle */}
            <button
              onClick={() => setShowSubtitles(!showSubtitles)}
              className={`px-2 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                showSubtitles ? 'bg-[#C89B3C]/20 text-amber-300 border border-amber-400/40' : 'text-white/40 bg-white/5'
              }`}
              title="Toggle Subtitles (CC)"
            >
              CC
            </button>

            {/* Audio Mute Toggle */}
            <button
              onClick={() => {
                if (!isMuted) {
                  videoSpeechNarrator.stop();
                  setIsMuted(true);
                } else {
                  setIsMuted(false);
                }
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 transition-colors"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* BOTTOM ACTION & TAKEAWAYS PANEL */}
        <div className="p-4 bg-[#0E151E] border-t border-white/10 space-y-3">
          {/* Key Rights Summary */}
          <div>
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block mb-1">
              Key Citizen Rights in this Story:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {video.keyTakeaways.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-1.5 text-xs text-white/80">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons: Helpline, Ask AI, Save to Vault */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
            {video.helpline && (
              <a
                href={`tel:${video.helpline}`}
                className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 hover:bg-emerald-900 text-emerald-300 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Helpline: {video.helpline}</span>
              </a>
            )}

            <div className="flex items-center space-x-2 ml-auto">
              {onSaveToVault && (
                <button
                  onClick={handleSaveTakeaways}
                  disabled={hasSavedToVault}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-medium flex items-center space-x-1.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C89B3C]" />
                  <span>{hasSavedToVault ? 'Saved to Vault ✓' : 'Save to Vault'}</span>
                </button>
              )}

              <button
                onClick={() => {
                  videoSpeechNarrator.stop();
                  onClose();
                  onAskAi(
                    `Can you explain the law featured in the story "${video.title}" (${video.sectionOrArticle}) and how to handle this dilemma step by step?`
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] text-white text-xs font-semibold shadow-sm flex items-center space-x-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Ask AI About This Story</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
