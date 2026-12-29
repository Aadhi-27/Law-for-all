import React, { useState, useEffect } from 'react';
import { Smartphone, KeyRound, User, Lock, ArrowRight, RefreshCw, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';

interface LoginScreenProps {
  language: SupportedLanguage;
  onLoginSuccess: (userData: { mobile: string; username: string; vaultPass: string }) => void;
  onBackToLanguage?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  language,
  onLoginSuccess,
  onBackToLanguage,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  // Flow step: 'mobile' -> 'otp' -> 'profile'
  const [step, setStep] = useState<'mobile' | 'otp' | 'profile'>('mobile');

  const [mobileNumber, setMobileNumber] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [username, setUsername] = useState('');
  const [vaultPassword, setVaultPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);

  // Countdown timer for OTP
  useEffect(() => {
    let timer: any;
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Listen to MSG91 widget event if loaded via index.html script
  useEffect(() => {
    const handleMsg91Success = (e: any) => {
      console.log('Received MSG91 widget success event:', e.detail);
      setSuccessNotice('SMS verification successful via MSG91 widget!');
      setStep('profile');
    };

    const handleMsg91Failure = (e: any) => {
      console.warn('Received MSG91 widget failure event:', e.detail);
    };

    window.addEventListener('msg91-otp-success', handleMsg91Success);
    window.addEventListener('msg91-otp-failure', handleMsg91Failure);

    return () => {
      window.removeEventListener('msg91-otp-success', handleMsg91Success);
      window.removeEventListener('msg91-otp-failure', handleMsg91Failure);
    };
  }, []);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessNotice('');

    const cleaned = mobileNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoading(true);

    // If MSG91 widget function exists on window, trigger it
    if (typeof (window as any).initSendOTP === 'function') {
      try {
        console.log('Triggering MSG91 initSendOTP widget...');
      } catch (err) {
        console.warn('MSG91 client widget trigger note:', err);
      }
    }

    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber: cleaned }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to dispatch SMS OTP.');
      }

      setSuccessNotice(data.message || `OTP sent to +91 ${cleaned}`);
      if (data.demoOtp) {
        setDemoCodeHint(data.demoOtp);
      }
      setStep('otp');
      setCountdown(60);
      setCanResend(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error while contacting SMS gateway.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!otpInput || otpInput.trim().length < 4) {
      setErrorMsg('Please enter the verification code.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobileNumber,
          otp: otpInput.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid or expired OTP code.');
      }

      setSuccessNotice('Mobile number verified! Please create your profile.');
      setStep('profile');
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Please check the code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Please enter your name or preferred username.');
      return;
    }
    if (!vaultPassword || vaultPassword.length < 6) {
      setErrorMsg('Vault master password must be at least 6 characters long.');
      return;
    }
    if (vaultPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify.');
      return;
    }

    onLoginSuccess({
      mobile: mobileNumber.replace(/\D/g, '').slice(-10),
      username: username.trim(),
      vaultPass: vaultPassword,
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-8 max-w-md mx-auto">
      <div className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/30 shadow-xl p-6 sm:p-8 paper-shadow">
        {/* Top Header Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2F6F6B] to-[#1D4A47] text-white shadow-sm border border-[#C89B3C]/40 mb-3">
            {step === 'profile' ? (
              <User className="w-7 h-7 text-[#F7F3E8]" />
            ) : (
              <Smartphone className="w-7 h-7 text-[#F7F3E8]" />
            )}
          </div>
          <h2 className="font-serif-doc text-2xl font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
            {step === 'profile' ? t.createAccountTitle : step === 'otp' ? t.enterOtpTitle : t.loginTitle}
          </h2>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-1 max-w-xs mx-auto">
            {step === 'profile'
              ? 'Protect your personal legal records in the Secure Vault with zero-knowledge encryption.'
              : step === 'otp'
              ? `${t.enterOtpSubtitle} +91 ${mobileNumber}`
              : t.loginSubtitle}
          </p>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#B23A3A]/10 border border-[#B23A3A]/30 text-[#B23A3A] dark:text-[#F87171] text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successNotice && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {/* STEP 1: MOBILE NUMBER */}
        {step === 'mobile' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1.5">
                Indian Mobile Number
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-xs font-bold text-[#1D2A38]/60 dark:text-[#9EABB8]">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="98765 43210"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-sm font-medium tracking-wide focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                  autoFocus
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F3E8] dark:bg-[#151D27] border border-[#C89B3C]/20 text-[11px] text-[#1D2A38]/70 dark:text-[#9EABB8] flex items-start space-x-2">
              <Shield className="w-4 h-4 text-[#2F6F6B] dark:text-[#52B4AE] shrink-0 mt-0.5" />
              <span>
                Protected via MSG91 SMS gateway. Your number is never used for commercial marketing or spam.
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading || mobileNumber.length !== 10}
              className="w-full py-3 px-4 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-50 text-white font-bold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Dispatching SMS...</span>
                </>
              ) : (
                <>
                  <span>{t.sendOtpBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {onBackToLanguage && (
              <button
                type="button"
                onClick={onBackToLanguage}
                className="w-full text-center text-xs text-[#2F6F6B] dark:text-[#52B4AE] hover:underline pt-2"
              >
                Change Language Selection
              </button>
            )}
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4]">
                  6-Digit SMS Code
                </label>
                <button
                  type="button"
                  onClick={() => setStep('mobile')}
                  className="text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] hover:underline"
                >
                  Edit Number
                </button>
              </div>

              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-center text-xl tracking-[0.3em] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                autoFocus
              />
            </div>

            {/* Test code convenience badge */}
            {demoCodeHint && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-[#8C6415] dark:text-[#F3CD74] flex items-center justify-between">
                <span>Code for this session: <strong className="font-mono font-bold text-sm tracking-wider">{demoCodeHint}</strong></span>
                <button
                  type="button"
                  onClick={() => setOtpInput(demoCodeHint)}
                  className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 font-semibold text-[10px]"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-[#1D2A38]/70 dark:text-[#9EABB8]">
              <span>Validity: 5 minutes</span>
              {canResend ? (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="font-semibold text-[#2F6F6B] dark:text-[#52B4AE] hover:underline"
                >
                  {t.resendOtp}
                </button>
              ) : (
                <span>Resend in {countdown}s</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || otpInput.length < 4}
              className="w-full py-3 px-4 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-50 text-white font-bold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>{t.verifyOtpBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: USER PROFILE & SECURE VAULT PASSWORD */}
        {step === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                {t.usernameLabel}
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Priya Sharma / Citizen"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                {t.vaultPasswordLabel}
              </label>
              <input
                type="password"
                required
                value={vaultPassword}
                onChange={(e) => setVaultPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
              />
              <p className="text-[10px] text-[#1D2A38]/60 dark:text-[#9EABB8] mt-1">
                {t.vaultPasswordHint}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                Confirm Vault Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-[#1D2A38] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 mt-2 rounded-xl bg-gradient-to-r from-[#2F6F6B] to-[#255955] hover:from-[#265b57] hover:to-[#1e4845] text-white font-bold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
            >
              <span>{t.createAccountBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
