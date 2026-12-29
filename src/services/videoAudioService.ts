import { SupportedLanguage } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/languages';

/**
 * Web Audio API synthesized sound effects for cinematic story video cues.
 * Completely standalone, works offline and in any sandboxed browser environment.
 */
class VideoSoundSynthesizer {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Resonant courtroom gavel impact
   */
  public playGavel() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Low frequency punch
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch {}
  }

  /**
   * Delicate acoustic transition chime for new story scenes
   */
  public playSceneChime() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);

        gain.gain.setValueAtTime(0.12, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.6);
      });
    } catch {}
  }

  /**
   * Harmonious success chime for legal resolution / justice scene
   */
  public playJusticeChime() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const freqs = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.1);

        gain.gain.setValueAtTime(0.15, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.8);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.8);
      });
    } catch {}
  }
}

export const videoSoundEffects = new VideoSoundSynthesizer();

/**
 * Multilingual Speech Synthesis Narrator for Story Videos.
 * Synchronizes voiceover in English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, and Kannada.
 */
export class VideoSpeechNarrator {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isPausedState: boolean = false;

  public speak({
    text,
    language,
    rate = 1.0,
    onStart,
    onEnd,
    onError,
  }: {
    text: string;
    language: SupportedLanguage;
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    this.stop();

    const langInfo = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    const speechCode = langInfo ? langInfo.speechCode : 'en-IN';

    // Clean text of non-pronounceable markers
    const cleaned = text
      .replace(/[*_#`~[\]]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/₹/g, ' rupees ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = speechCode;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    // Pick best available regional voice
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice =
      voices.find((v) => v.lang === speechCode) ||
      voices.find((v) => v.lang.startsWith(language)) ||
      voices.find((v) => v.lang === 'en-IN') ||
      voices[0];

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      this.isPausedState = false;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      this.isPausedState = false;
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis video error:', e);
      this.isPausedState = false;
      this.currentUtterance = null;
      if (onError) onError();
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  public pause() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      this.isPausedState = true;
    }
  }

  public resume() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
      this.isPausedState = false;
    }
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isPausedState = false;
      this.currentUtterance = null;
    }
  }

  public isSpeaking(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.speaking;
  }

  public isPaused(): boolean {
    return this.isPausedState;
  }
}

export const videoSpeechNarrator = new VideoSpeechNarrator();
