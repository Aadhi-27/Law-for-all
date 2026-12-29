import React, { useEffect, useState, useRef } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from '../data/languages';

interface SpeechNarratorProps {
  textToSpeak: string;
  language: SupportedLanguage;
  onSpeakingChange: (isSpeaking: boolean) => void;
  autoPlay?: boolean;
}

export const SpeechNarrator: React.FC<SpeechNarratorProps> = ({
  textToSpeak,
  language,
  onSpeakingChange,
  autoPlay = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      onSpeakingChange(false);
    };
  }, [onSpeakingChange]);

  // Clean raw markdown and emojis for clear, natural audio narration
  const cleanTextForSpeech = (raw: string): string => {
    return raw
      // Replace section headers with clean spoken titles
      .replace(/###?\s*🔍\s*The Situation/gi, 'The Situation. ')
      .replace(/###?\s*📜\s*The Law/gi, 'The Law. ')
      .replace(/###?\s*⚖️\s*Punishment\s*(?:\/\s*Consequence)?/gi, 'Punishment and Legal Consequence. ')
      .replace(/###?\s*🛡️\s*How to Protect Yourself/gi, 'How to Protect Yourself and Remedies. ')
      .replace(/###?\s*⚠️\s*Disclaimer/gi, 'Disclaimer. ')
      .replace(/[*#_`~>[\]]/g, ' ') // remove markdown syntax
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '') // remove emojis so TTS doesn't read symbol names
      .replace(/https?:\/\/\S+/g, 'link') // replace urls
      .replace(/\s+/g, ' ')
      .replace(/\.\s*\./g, '.')
      .trim();
  };

  // Ensure voices are loaded even if async in Chrome/Safari
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const handlePlay = () => {
    if (!('speechSynthesis' in window) || !textToSpeak) return;

    window.speechSynthesis.cancel();

    const cleaned = cleanTextForSpeech(textToSpeak);
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utteranceRef.current = utterance;

    // Set voice language code
    utterance.lang = langMeta.speechCode;
    utterance.rate = speechRate;
    utterance.pitch = 1.0;

    // Attempt to find appropriate native language voice
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(
      (v) =>
        v.lang === langMeta.speechCode ||
        v.lang.startsWith(langMeta.code) ||
        (langMeta.code !== 'en' && v.name.toLowerCase().includes(langMeta.name.toLowerCase()))
    );

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      onSpeakingChange(true);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      onSpeakingChange(false);
    };

    utterance.onerror = (e) => {
      console.warn('Speech error:', e);
      setIsPlaying(false);
      setIsPaused(false);
      onSpeakingChange(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePauseResume = () => {
    if (!window.speechSynthesis) return;

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      onSpeakingChange(false);
    } else if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      onSpeakingChange(true);
    }
  };

  const handleStop = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    onSpeakingChange(false);
  };

  // Autoplay trigger if enabled
  useEffect(() => {
    if (autoPlay && textToSpeak && !isPlaying) {
      handlePlay();
    }
  }, [textToSpeak]);

  if (!isSupported) {
    return null;
  }

  return (
    <div className="inline-flex items-center gap-1.5 p-1 bg-[#F7F3E8] dark:bg-[#1A2430] rounded-xl border border-[#C89B3C]/30 text-xs shadow-2xs">
      {!isPlaying ? (
        /* Play Button (when stopped) */
        <button
          onClick={handlePlay}
          className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#2F6F6B] hover:bg-[#265b57] active:scale-95 text-white font-medium rounded-lg transition-all"
          title={t.playAudio || 'Listen to legal explanation'}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{t.playAudio || 'Listen'}</span>
        </button>
      ) : (
        /* Play/Pause toggle & Stop button when actively playing or paused */
        <>
          <button
            onClick={handlePauseResume}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
              isPaused
                ? 'bg-[#C89B3C] hover:bg-[#B3872E] text-white'
                : 'bg-[#2F6F6B] hover:bg-[#265b57] text-white shadow-xs'
            }`}
            title={isPaused ? 'Resume narration' : 'Pause narration'}
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
                {/* Audio pulse indicator */}
                <span className="flex items-center space-x-0.5 ml-1">
                  <span className="w-1 h-3 bg-white rounded-full animate-pulse" />
                  <span className="w-1 h-2 bg-white/75 rounded-full animate-pulse delay-75" />
                  <span className="w-1 h-3.5 bg-white rounded-full animate-pulse delay-150" />
                </span>
              </>
            )}
          </button>

          <button
            onClick={handleStop}
            className="flex items-center space-x-1 px-2 py-1 bg-[#B23A3A]/15 hover:bg-[#B23A3A]/25 text-[#B23A3A] dark:text-[#E86464] font-medium rounded-lg transition-all"
            title={t.stopAudio || 'Stop narration'}
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.stopAudio || 'Stop'}</span>
          </button>
        </>
      )}

      {/* Speed rate toggle */}
      <button
        onClick={() => {
          const nextRate = speechRate === 1.0 ? 1.2 : speechRate === 1.2 ? 0.85 : 1.0;
          setSpeechRate(nextRate);
        }}
        className="px-2 py-1 text-[11px] font-mono font-semibold rounded-lg bg-black/5 dark:bg-white/10 text-[#1D2A38] dark:text-[#E9EEF4] hover:bg-black/10 transition-colors"
        title="Speech Speed"
      >
        {speechRate}x
      </button>
    </div>
  );
};
