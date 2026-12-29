import React, { useEffect, useState } from 'react';

interface AvatarFaceProps {
  isSpeaking: boolean;
  isListening?: boolean;
  size?: 'sm' | 'md' | 'lg';
  statusText?: string;
  onClickAvatar?: () => void;
}

export const AvatarFace: React.FC<AvatarFaceProps> = ({
  isSpeaking,
  isListening = false,
  size = 'md',
  statusText,
  onClickAvatar,
}) => {
  const [mouthFrame, setMouthFrame] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

  // Animate mouth when speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthFrame(0);
      return;
    }
    const interval = setInterval(() => {
      setMouthFrame((prev) => (prev + 1) % 4);
    }, 150);
    return () => clearInterval(interval);
  }, [isSpeaking]);

  // Periodic blinking
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 200);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  const sizeClasses = {
    sm: 'w-14 h-14',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  }[size];

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div
        onClick={onClickAvatar}
        className={`relative ${sizeClasses} rounded-full cursor-pointer transition-transform duration-300 ${
          isSpeaking ? 'scale-105' : 'hover:scale-102'
        }`}
      >
        {/* Pulsing soundwave rings when speaking */}
        {isSpeaking && (
          <>
            <span className="absolute -inset-2 rounded-full border-2 border-[#2F6F6B]/40 animate-ping pointer-events-none" />
            <span className="absolute -inset-4 rounded-full border border-[#C89B3C]/30 animate-pulse pointer-events-none" />
          </>
        )}

        {/* Listening wave ring */}
        {isListening && (
          <span className="absolute -inset-3 rounded-full border-2 border-rose-500/50 animate-ping pointer-events-none" />
        )}

        {/* SVG Avatar Face */}
        <div className="w-full h-full rounded-full shadow-md overflow-hidden bg-gradient-to-b from-[#FFFDF7] to-[#F1E8D2] dark:from-[#253241] dark:to-[#17212C] border-2 border-[#C89B3C]/50 flex items-center justify-center relative">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background Halo */}
            <circle cx="50" cy="50" r="46" fill="url(#bg-gradient)" />
            <defs>
              <linearGradient id="bg-gradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F9F5EC" />
                <stop offset="1" stopColor="#EADDC4" />
              </linearGradient>
            </defs>

            {/* Hair / Headgear */}
            <path
              d="M20 44C20 27 33 15 50 15C67 15 80 27 80 44C80 46 78 47 76 46C73 44 68 40 50 40C32 40 27 44 24 46C22 47 20 46 20 44Z"
              fill="#222B35"
            />

            {/* Friendly Face Base */}
            <ellipse cx="50" cy="54" rx="28" ry="30" fill="#FCEBD6" />

            {/* Respectful Forehead Tilak/Insignia */}
            <path d="M49 32L51 32L51.5 39L48.5 39Z" fill="#C89B3C" />
            <circle cx="50" cy="41" r="1.5" fill="#B23A3A" />

            {/* Spectacles / Wise look */}
            <circle cx="38" cy="52" r="9" stroke="#2F6F6B" strokeWidth="2.2" fill="none" />
            <circle cx="62" cy="52" r="9" stroke="#2F6F6B" strokeWidth="2.2" fill="none" />
            <line x1="47" y1="52" x2="53" y2="52" stroke="#2F6F6B" strokeWidth="2.2" />
            <line x1="29" y1="50" x2="22" y2="47" stroke="#2F6F6B" strokeWidth="1.8" />
            <line x1="71" y1="50" x2="78" y2="47" stroke="#2F6F6B" strokeWidth="1.8" />

            {/* Eyes (Open or Blinking) */}
            {isBlinking ? (
              <>
                <line x1="33" y1="52" x2="43" y2="52" stroke="#1D2A38" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="57" y1="52" x2="67" y2="52" stroke="#1D2A38" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                {/* Left Eye */}
                <circle cx="38" cy="52" r="3.2" fill="#1D2A38" />
                <circle cx="39.2" cy="50.8" r="1.1" fill="#FFFFFF" />

                {/* Right Eye */}
                <circle cx="62" cy="52" r="3.2" fill="#1D2A38" />
                <circle cx="63.2" cy="50.8" r="1.1" fill="#FFFFFF" />
              </>
            )}

            {/* Cheerful Eyebrows */}
            <path d="M32 43C35 41 41 41 44 43" stroke="#222B35" strokeWidth="2" strokeLinecap="round" />
            <path d="M56 43C59 41 65 41 68 43" stroke="#222B35" strokeWidth="2" strokeLinecap="round" />

            {/* Subtle Nose */}
            <path d="M50 51V58C50 59.5 48.5 60.5 47 60.5" stroke="#D89A6B" strokeWidth="1.8" strokeLinecap="round" />

            {/* Animated Mouth */}
            {!isSpeaking ? (
              // Gentle reassuring smile
              <path
                d="M42 67C46 71 54 71 58 67"
                stroke="#B23A3A"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : mouthFrame === 0 ? (
              // Open shape 1
              <ellipse cx="50" cy="68" rx="5.5" ry="4" fill="#B23A3A" />
            ) : mouthFrame === 1 ? (
              // Wide talking shape
              <ellipse cx="50" cy="69" rx="7.5" ry="6.5" fill="#882020" />
            ) : mouthFrame === 2 ? (
              // Medium shape
              <path
                d="M41 67Q50 74 59 67Q50 71 41 67Z"
                fill="#B23A3A"
              />
            ) : (
              // Speaking O shape
              <circle cx="50" cy="69" r="4.8" fill="#882020" />
            )}

            {/* Citizen Saathi Stole/Scarf (Teal & Gold) */}
            <path d="M22 78C30 73 40 73 50 76C60 73 70 73 78 78L83 95C70 98 30 98 17 95L22 78Z" fill="#2F6F6B" />
            <path d="M24 82C32 78 40 78 50 81C60 78 68 78 76 82" stroke="#C89B3C" strokeWidth="1.8" />
          </svg>

          {/* Active Speaking Equalizer floating badge */}
          {isSpeaking && (
            <div className="absolute bottom-1 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center space-x-0.5">
              <span className="w-1 h-2 bg-[#C89B3C] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-3.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-1.5 bg-[#C89B3C] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '75ms' }} />
            </div>
          )}
        </div>
      </div>

      {statusText && (
        <div className="mt-2 text-center">
          <p className="text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] flex items-center justify-center space-x-1">
            {isSpeaking && (
              <span className="w-2 h-2 rounded-full bg-[#C89B3C] inline-block animate-ping mr-1" />
            )}
            <span>{statusText}</span>
          </p>
        </div>
      )}
    </div>
  );
};
