import React, { useState, useEffect } from 'react';
import {
  Fingerprint,
  Lock,
  KeyRound,
  AlertCircle,
  X,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';
import {
  authenticateWithWebAuthn,
  checkBiometricPlatformAvailable,
} from '../services/cryptoVault';

interface BiometricUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
  username?: string;
  savedVaultPassword?: string;
  onUnlockSuccess: (password: string) => void;
}

export const BiometricUnlockModal: React.FC<BiometricUnlockModalProps> = ({
  isOpen,
  onClose,
  language,
  username = 'citizen',
  savedVaultPassword,
  onUnlockSuccess,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [usePasswordInput, setUsePasswordInput] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [platformSupported, setPlatformSupported] = useState<boolean | null>(null);

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  // Check hardware biometric availability when modal opens
  useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setInfoMessage('');
      setPasswordInput('');
      setUsePasswordInput(false);

      checkBiometricPlatformAvailable()
        .then((available) => {
          setPlatformSupported(available);
          if (!available) {
            setInfoMessage('Device platform biometrics not detected. You can unlock with your master password.');
          }
        })
        .catch(() => setPlatformSupported(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Real WebAuthn Biometric Trigger (Fingerprint scanner / Touch ID / Face ID)
  const handleBiometricScan = async () => {
    setErrorMessage('');
    setInfoMessage('');
    setIsScanning(true);

    try {
      const result = await authenticateWithWebAuthn(username);

      setIsScanning(false);

      if (result.success) {
        if (savedVaultPassword) {
          onUnlockSuccess(savedVaultPassword);
        } else {
          // If no stored session password in memory (e.g. after fresh reload), prompt for master password
          setUsePasswordInput(true);
          setInfoMessage('Native Biometrics verified! Enter your master password to decrypt your stored vault data.');
        }
      } else {
        // Biometric was cancelled or unsupported -> Smooth fallback to Master Password
        setUsePasswordInput(true);
        if (result.cancelled) {
          setErrorMessage('Biometric scan was cancelled or timed out. Please unlock with your master password.');
        } else if (result.unsupported) {
          setErrorMessage('Biometric authentication is not supported or restricted in this environment. Use master password.');
        } else {
          setErrorMessage(result.error || 'Biometric authentication failed. Please enter your master password.');
        }
      }
    } catch (err: any) {
      setIsScanning(false);
      setUsePasswordInput(true);
      setErrorMessage('Biometric authentication error. Please use your master password.');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!passwordInput.trim()) {
      setErrorMessage('Please enter your vault master password.');
      return;
    }

    onUnlockSuccess(passwordInput.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/30 shadow-2xl p-6 relative overflow-hidden paper-shadow">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#1D2A38]/60 dark:text-[#9EABB8] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Security Header */}
        <div className="text-center pt-1 pb-3">
          <div className="inline-flex items-center justify-center w-13 h-13 rounded-2xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] mb-2 border border-[#2F6F6B]/20">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="font-serif-doc text-xl font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
            {t.vaultLockedTitle}
          </h3>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1 max-w-xs mx-auto">
            {t.vaultLockedSubtitle}
          </p>

          {/* WebAuthn Hardware Indicator Badge */}
          <div className="mt-2.5 inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#C89B3C]/10 dark:bg-[#C89B3C]/15 text-[#8F6612] dark:text-[#E2BC65] border border-[#C89B3C]/25 text-[10px] font-medium">
            <ShieldCheck className="w-3 h-3 text-[#2F6F6B] dark:text-[#52B4AE]" />
            <span>
              {platformSupported === false
                ? 'WebAuthn Ready • Password Fallback'
                : 'Native WebAuthn Biometrics (Touch ID / Face ID)'}
            </span>
          </div>
        </div>

        {/* Informative notice if any */}
        {infoMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-[#2F6F6B]/10 border border-[#2F6F6B]/30 text-[#2F6F6B] dark:text-[#52B4AE] text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* Error notification */}
        {errorMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-[#B23A3A]/10 border border-[#B23A3A]/30 text-[#B23A3A] dark:text-[#F87171] text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!usePasswordInput ? (
          <div className="flex flex-col items-center py-2 space-y-4">
            {/* Interactive Biometric Sensor Touchpad */}
            <div
              onClick={!isScanning ? handleBiometricScan : undefined}
              className={`relative w-28 h-28 rounded-3xl flex items-center justify-center cursor-pointer transition-all duration-300 border-2 ${
                isScanning
                  ? 'border-[#2F6F6B] bg-[#2F6F6B]/15 scale-105 shadow-lg ring-4 ring-[#2F6F6B]/20'
                  : 'border-[#C89B3C]/40 bg-[#F7F3E8] dark:bg-[#151D27] hover:border-[#2F6F6B] hover:shadow-md active:scale-95'
              }`}
              title="Click to trigger native fingerprint or Touch ID"
            >
              <Fingerprint
                className={`w-16 h-16 transition-colors ${
                  isScanning
                    ? 'text-[#2F6F6B] dark:text-[#52B4AE] animate-pulse'
                    : 'text-[#1D2A38]/70 dark:text-[#E9EEF4]'
                }`}
              />

              {/* Scanning Active Laser Beam */}
              {isScanning && (
                <div className="absolute inset-x-3 h-1 bg-[#2F6F6B] dark:bg-[#52B4AE] rounded-full shadow-md animate-bounce top-1/2 -translate-y-1/2" />
              )}
            </div>

            <p className="text-xs text-center text-[#1D2A38]/80 dark:text-[#CBD5E1] px-2">
              {isScanning
                ? 'Device prompt active: touch your sensor or look at camera...'
                : 'Tap to trigger device fingerprint, Touch ID, or Face ID'}
            </p>

            <button
              onClick={handleBiometricScan}
              disabled={isScanning}
              className="w-full py-3 px-4 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-50 text-white font-bold text-xs shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Waiting for Native Biometrics...</span>
                </>
              ) : (
                <>
                  <Fingerprint className="w-4 h-4" />
                  <span>{t.biometricUnlockBtn}</span>
                </>
              )}
            </button>

            {/* Smooth Fallback Switch */}
            <button
              type="button"
              onClick={() => {
                setUsePasswordInput(true);
                setErrorMessage('');
              }}
              className="text-xs text-[#2F6F6B] dark:text-[#52B4AE] font-semibold hover:underline flex items-center space-x-1.5 pt-1"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Use Master Password Instead</span>
            </button>
          </div>
        ) : (
          /* Smooth Master Password Fallback */
          <form onSubmit={handlePasswordSubmit} className="space-y-4 py-2">
            <div>
              <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                Enter Master Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Master encryption password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1D2A38]/50 dark:text-[#9EABB8] hover:text-[#1D2A38]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#1D2A38]/60 dark:text-[#9EABB8]/70 mt-1">
                Derived with PBKDF2 (100,000 iterations) to decrypt AES-GCM vault files and notes.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] text-white font-bold text-xs shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>{t.passwordUnlockBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUsePasswordInput(false);
                setErrorMessage('');
              }}
              className="w-full text-center text-xs text-[#2F6F6B] dark:text-[#52B4AE] hover:underline flex items-center justify-center space-x-1"
            >
              <Fingerprint className="w-3.5 h-3.5" />
              <span>Back to Native Biometrics</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
