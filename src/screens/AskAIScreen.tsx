import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Lock,
  Copy,
  Check,
  RotateCcw,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { ChatMessage, SupportedLanguage, UserSession } from '../types';
import { UI_TRANSLATIONS, SUPPORTED_LANGUAGES } from '../data/languages';
import { AvatarFace } from '../components/AvatarFace';
import { SpeechNarrator } from '../components/SpeechNarrator';
import { LegalDisclaimerBanner } from '../components/LegalDisclaimerBanner';
import { StructuredLegalMessage } from '../components/StructuredLegalMessage';

interface AskAIScreenProps {
  userSession: UserSession;
  language: SupportedLanguage;
  pendingPrompt?: string;
  onClearPendingPrompt?: () => void;
  onSaveToVault?: (title: string, content: string) => void;
  onOpenHelplines: () => void;
}

export const AskAIScreen: React.FC<AskAIScreenProps> = ({
  userSession,
  language,
  pendingPrompt,
  onClearPendingPrompt,
  onSaveToVault,
  onOpenHelplines,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      sender: 'assistant',
      text: `Hello ${userSession.username || 'Citizen'}! I am **Nyaya Saathi**, your personal legal explainer. 

Ask me any question in simple everyday language — whether about:
• Police arrest procedures and your rights under **Article 22**
• Right to Life, Privacy & Dignity under **Article 21**
• Free legal aid lawyer under **Article 39A**
• UPI / cyber fraud reporting via **Helpline 1930**
• Landlord deposit disputes & eviction rules
• Consumer defect compensation & refund timelines

You can also tap the **Listen** button to hear my answers spoken aloud in your regional language.

*This is a simplified explanation, not legal advice. For your specific situation, please consult a lawyer or your nearest legal aid cell.*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [currentSpokenText, setCurrentSpokenText] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false);
  const [savedSuccessMap, setSavedSuccessMap] = useState<Record<string, boolean>>({});
  const [copiedMap, setCopiedMap] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Check speech recognition support
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setSpeechRecognitionSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = langMeta.speechCode;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery(transcript);
        setIsListening(false);
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [langMeta]);

  // If redirected with a prompt
  useEffect(() => {
    if (pendingPrompt) {
      setInputQuery(pendingPrompt);
      handleSendMessage(pendingPrompt);
      if (onClearPendingPrompt) onClearPendingPrompt();
    }
  }, [pendingPrompt]);

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = langMeta.speechCode;
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Speech recognition start failed:', err);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/legal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          language,
          history: messages.slice(-4),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to get answer from legal explainer.');
      }

      const assistantMessage: ChatMessage = {
        id: 'ai_' + Date.now(),
        sender: 'assistant',
        text: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setCurrentSpokenText(data.answer);
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: 'err_' + Date.now(),
        sender: 'assistant',
        text: `Sorry, I encountered an issue: ${err.message || 'Please check your internet connection or try rephrasing your legal question.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMap((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedMap((prev) => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleSaveNote = (msg: ChatMessage) => {
    if (!onSaveToVault) return;
    const title = `Legal Advice: ${msg.text.slice(0, 35)}...`;
    onSaveToVault(title, msg.text);
    setSavedSuccessMap((prev) => ({ ...prev, [msg.id]: true }));
    setTimeout(() => {
      setSavedSuccessMap((prev) => ({ ...prev, [msg.id]: false }));
    }, 3000);
  };

  return (
    <div className="pb-28 pt-2 px-3 sm:px-4 max-w-2xl mx-auto flex flex-col h-[calc(100vh-60px)]">
      {/* Top Interactive Companion Card with Animated Face */}
      <div className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-2xl p-3.5 border border-[#C89B3C]/30 paper-shadow shrink-0 mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="shrink-0">
            <AvatarFace
              isSpeaking={isAvatarSpeaking}
              isListening={isListening}
              size="sm"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5">
              <h3 className="font-serif-doc font-bold text-base text-[#1D2A38] dark:text-[#E9EEF4] truncate">
                {t.askAiTitle}
              </h3>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#2F6F6B]/15 text-[#2F6F6B] dark:text-[#52B4AE] font-semibold">
                {langMeta.nativeName}
              </span>
            </div>
            <p className="text-[11px] text-[#1D2A38]/70 dark:text-[#9EABB8] truncate">
              {isAvatarSpeaking
                ? t.speakingIndicator
                : isListening
                ? t.voiceInputListening
                : t.askAiSubtitle}
            </p>
          </div>
        </div>

        {/* Global Speech Audio controls */}
        {currentSpokenText && (
          <div className="shrink-0">
            <SpeechNarrator
              textToSpeak={currentSpokenText}
              language={language}
              onSpeakingChange={setIsAvatarSpeaking}
              autoPlay={false}
            />
          </div>
        )}
      </div>

      {/* Persistent Disclaimer */}
      <div className="shrink-0">
        <LegalDisclaimerBanner language={language} onOpenHelplines={onOpenHelplines} />
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 my-1">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isCopied = copiedMap[msg.id];
          const isSaved = savedSuccessMap[msg.id];

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} transition-all`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl p-4 shadow-2xs text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#2F6F6B] text-white rounded-tr-xs'
                    : 'bg-[#FFFDF7] dark:bg-[#19232F] text-[#1D2A38] dark:text-[#E9EEF4] border border-[#C89B3C]/30 rounded-tl-xs paper-shadow'
                }`}
              >
                {!isUser ? (
                  <StructuredLegalMessage text={msg.text} />
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}

                {/* Assistant Message Actions: Speak, Copy, Save to Secure Vault */}
                {!isUser && (
                  <div className="mt-3 pt-2.5 border-t border-[#C89B3C]/20 dark:border-[#283648] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    {/* Audio Reader */}
                    <SpeechNarrator
                      textToSpeak={msg.text}
                      language={language}
                      onSpeakingChange={setIsAvatarSpeaking}
                    />

                    <div className="flex items-center space-x-1.5">
                      {/* Copy */}
                      <button
                        onClick={() => handleCopyText(msg.text, msg.id)}
                        className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 text-[#1D2A38]/70 dark:text-[#9EABB8] transition-colors flex items-center space-x-1"
                        title={t.copyText}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{t.copyText}</span>
                          </>
                        )}
                      </button>

                      {/* Save to Vault */}
                      {onSaveToVault && (
                        <button
                          onClick={() => handleSaveNote(msg)}
                          className="px-2 py-1 rounded-lg bg-[#C89B3C]/15 hover:bg-[#C89B3C]/25 text-[#8C6415] dark:text-[#E2BC65] font-semibold transition-colors flex items-center space-x-1"
                          title="Save encrypted in Secure Vault"
                        >
                          <Lock className="w-3 h-3" />
                          <span>{isSaved ? 'Saved in Vault!' : 'Save to Vault'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-[#1D2A38]/50 dark:text-[#9EABB8]/60 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start space-x-2">
            <div className="p-3.5 rounded-2xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/30 text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] flex items-center space-x-2 paper-shadow">
              <span className="w-2 h-2 rounded-full bg-[#2F6F6B] animate-ping" />
              <span>Analyzing Indian legal code & preparing simple explanation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      {messages.length <= 2 && (
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1 scrollbar-none shrink-0">
          {[
            'Can police arrest a woman at night?',
            'How to get free legal aid under Art 39A?',
            'Landlord not returning 50k deposit',
            'Bank OTP scam recovery in golden hour',
          ].map((promptText, pIdx) => (
            <button
              key={pIdx}
              onClick={() => handleSendMessage(promptText)}
              className="px-2.5 py-1 rounded-xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/25 text-[11px] text-[#1D2A38]/80 dark:text-[#CBD5E1] whitespace-nowrap hover:border-[#2F6F6B] transition-all active:scale-95 shrink-0"
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

      {/* Input Box with Voice Mic & Send */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="shrink-0 pt-2 relative"
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={t.askAiPlaceholder}
            className="w-full pl-4 pr-24 py-3 rounded-2xl border border-[#C89B3C]/40 bg-[#FFFDF7] dark:bg-[#19232F] text-sm text-[#1D2A38] dark:text-[#E9EEF4] placeholder-[#1D2A38]/40 dark:placeholder-[#9EABB8]/60 focus:outline-none focus:ring-2 focus:ring-[#2F6F6B] shadow-md"
          />

          <div className="absolute right-2 flex items-center space-x-1">
            {/* Voice Input Mic */}
            {speechRecognitionSupported && (
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                className={`p-2 rounded-xl transition-all active:scale-95 ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-[#2F6F6B] dark:text-[#52B4AE] hover:bg-[#2F6F6B]/10'
                }`}
                title={isListening ? t.voiceInputListening : t.voiceInputStart}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}

            {/* Send Button */}
            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="p-2 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-40 text-white shadow-sm active:scale-95 transition-all"
              title={t.sendQuestion}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
