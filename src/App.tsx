import React, { useState, useEffect } from 'react';
import {
  ActiveTab,
  SupportedLanguage,
  UserSession,
  DecryptedVaultEntry,
  DecryptedVaultFile,
  LawItem,
} from './types';
import { SUPPORTED_LANGUAGES } from './data/languages';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { EmergencyHelplinesModal } from './components/EmergencyHelplinesModal';
import { LanguageScreen } from './screens/LanguageScreen';
import { LoginScreen } from './screens/LoginScreen';
import { BiometricUnlockModal } from './screens/BiometricUnlockModal';
import { HomeScreen } from './screens/HomeScreen';
import { BrowseLawsScreen } from './screens/BrowseLawsScreen';
import { AskAIScreen } from './screens/AskAIScreen';
import { SecureVaultScreen } from './screens/SecureVaultScreen';
import {
  decryptAllVaultEntries,
  createEncryptedVaultEntry,
  getStoredEncryptedEntries,
  decryptAllVaultFiles,
  getAllStoredEncryptedFiles,
  encryptAndStoreFile,
} from './services/cryptoVault';

export function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('nyaya_dark_mode');
      if (stored !== null) return stored === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Selected Language (defaults to English or saved preference)
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nyaya_language');
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved as SupportedLanguage;
      }
    }
    return 'en';
  });

  // User session state
  const [userSession, setUserSession] = useState<UserSession>(() => {
    if (typeof window !== 'undefined') {
      const savedSession = localStorage.getItem('nyaya_user_session');
      if (savedSession) {
        try {
          return JSON.parse(savedSession);
        } catch (e) {
          console.warn('Could not parse user session:', e);
        }
      }
    }
    return {
      isLoggedIn: false,
      mobileNumber: '',
      username: '',
      selectedLanguage: 'en',
      biometricsEnabled: true,
      hasVaultPassword: false,
    };
  });

  // Flow step for first-time onboarding: 'language' | 'login' | 'app'
  const [onboardingStep, setOnboardingStep] = useState<'language' | 'login' | 'app'>(() => {
    if (typeof window !== 'undefined') {
      const savedSession = localStorage.getItem('nyaya_user_session');
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          if (parsed.isLoggedIn) return 'app';
        } catch {}
      }
      const savedLang = localStorage.getItem('nyaya_language');
      if (savedLang) return 'login';
    }
    return 'language';
  });

  // Main navigation tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Vault state
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [vaultPassword, setVaultPassword] = useState<string>('');
  const [decryptedVaultEntries, setDecryptedVaultEntries] = useState<DecryptedVaultEntry[]>([]);
  const [decryptedVaultFiles, setDecryptedVaultFiles] = useState<DecryptedVaultFile[]>([]);

  // Modals state
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isHelplinesModalOpen, setIsHelplinesModalOpen] = useState(false);

  // Cross-screen interaction state
  const [pendingCategory, setPendingCategory] = useState<string | undefined>(undefined);
  const [pendingPrompt, setPendingPrompt] = useState<string | undefined>(undefined);
  const [pendingLawId, setPendingLawId] = useState<string | undefined>(undefined);

  // Sync Dark mode with DOM
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nyaya_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Sync Language with LocalStorage
  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    localStorage.setItem('nyaya_language', lang);
  };

  // Seed sample initial encrypted vault note & document on first login
  const seedVaultIfEmpty = async (pass: string) => {
    const existing = getStoredEncryptedEntries();
    if (existing.length === 0) {
      try {
        await createEncryptedVaultEntry(
          'Sample Rent Deposit Security Notice',
          'Rental Agreement & Deposit',
          'Landlord acknowledged security deposit of Rs. 45,000 on June 1. Per Model Tenancy Act & clause 8, deposit refund is due within 30 days of vacation with zero unjustified deductions.',
          pass
        );
      } catch (e) {
        console.warn('Initial vault seed note:', e);
      }
    }

    const existingFiles = await getAllStoredEncryptedFiles();
    if (existingFiles.length === 0) {
      try {
        const sampleDocContent = `GOVERNMENT OF INDIA - CITIZEN LEGAL RECORD
==================================================
Reference: NYA-CYBER-2026-9821
Category: Cyber Financial Fraud & Identity Theft
Incident Date: 2026-03-15
Status: Formally Recorded in Secure Vault

INCIDENT RECORD:
1. Citizen received unauthorized spoofed SMS claiming bank KYC expiration.
2. Immediate complaint initiated on National Cyber Helpline (1930).
3. Zero-liability rule under RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18 invoked.

LEGAL CITATIONS:
- Section 66D, Information Technology Act 2000 (Cheating by impersonation).
- Section 318, Bharatiya Nyaya Sanhita 2023 (Cheating).
==================================================`;

        const sampleFile = new File([sampleDocContent], 'Cyber_Complaint_Acknowledgment.txt', {
          type: 'text/plain',
        });
        await encryptAndStoreFile(sampleFile, 'Cyber Crime / Screenshot Evidence', pass);
      } catch (e) {
        console.warn('Initial file vault seed error:', e);
      }
    }
  };

  // Handle Login Success
  const handleLoginSuccess = async (userData: { mobile: string; username: string; vaultPass: string }) => {
    const session: UserSession = {
      isLoggedIn: true,
      mobileNumber: userData.mobile,
      username: userData.username,
      selectedLanguage: language,
      biometricsEnabled: true,
      hasVaultPassword: true,
    };
    setUserSession(session);
    setVaultPassword(userData.vaultPass);
    localStorage.setItem('nyaya_user_session', JSON.stringify(session));

    // Seed sample vault entry encrypted with their master password
    await seedVaultIfEmpty(userData.vaultPass);

    // Auto-unlock vault for first session
    setIsVaultUnlocked(true);
    const decResult = await decryptAllVaultEntries(userData.vaultPass);
    if (decResult.success) {
      setDecryptedVaultEntries(decResult.entries);
    }
    const filesResult = await decryptAllVaultFiles(userData.vaultPass);
    if (filesResult.success) {
      setDecryptedVaultFiles(filesResult.files);
    }

    setOnboardingStep('app');
    setActiveTab('home');
  };

  // Lock Vault
  const handleLockVault = () => {
    setIsVaultUnlocked(false);
    setDecryptedVaultEntries([]);
    setDecryptedVaultFiles([]);
  };

  // Unlock Vault after Biometric or Password verification
  const handleUnlockVaultSuccess = async (password: string) => {
    try {
      const decResult = await decryptAllVaultEntries(password);
      if (!decResult.success) {
        throw new Error(decResult.error || 'Decryption of vault notes failed.');
      }
      const filesResult = await decryptAllVaultFiles(password);

      setVaultPassword(password);
      setDecryptedVaultEntries(decResult.entries);
      setDecryptedVaultFiles(filesResult.success ? filesResult.files : []);
      setIsVaultUnlocked(true);
      setIsBiometricModalOpen(false);
      setActiveTab('vault');
    } catch (err: any) {
      alert('Decryption failed: ' + (err.message || 'Please verify your password.'));
    }
  };

  // Handle Navigation Tab Click (Intercept Vault tab if locked)
  const handleTabChange = (tab: ActiveTab) => {
    if (tab === 'vault' && !isVaultUnlocked) {
      setIsBiometricModalOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  // Save an AI answer or legal explanation into the Secure Vault
  const handleSaveToVault = async (title: string, content: string) => {
    if (!vaultPassword) {
      // Prompt user to unlock first
      setIsBiometricModalOpen(true);
      return;
    }
    try {
      const encrypted = await createEncryptedVaultEntry(
        title,
        'Personal Legal Diary',
        content,
        vaultPassword
      );
      setDecryptedVaultEntries((prev) => [
        {
          id: encrypted.id,
          title: encrypted.title,
          category: encrypted.category,
          content,
          createdAt: encrypted.createdAt,
          updatedAt: encrypted.updatedAt,
        },
        ...prev,
      ]);
    } catch (err) {
      console.error('Failed to save to vault:', err);
    }
  };

  // "Ask AI about this law" handler from Browse screen or Recently Viewed section
  const handleAskAiAboutLaw = (law: LawItem) => {
    const prompt = `Can you explain ${law.sectionOrArticle} (${law.title}) under the ${law.actName} in plain words with a real-life example?`;
    setPendingPrompt(prompt);
    setActiveTab('chat');
  };

  // "Select law" handler (from Recently Viewed or Featured provisions on Home)
  const handleSelectLaw = (law: LawItem) => {
    setPendingCategory(undefined);
    setPendingLawId(law.id);
    setActiveTab('browse');
  };

  // --- RENDERING ONBOARDING SCREENS ---
  if (onboardingStep === 'language') {
    return (
      <main className="min-h-screen bg-[#F7F3E8] dark:bg-[#121922] text-[#1D2A38] dark:text-[#E9EEF4] transition-colors">
        <LanguageScreen
          initialLanguage={language}
          onLanguageSelected={(selected) => {
            handleSelectLanguage(selected);
            setOnboardingStep('login');
          }}
        />
      </main>
    );
  }

  if (onboardingStep === 'login') {
    return (
      <main className="min-h-screen bg-[#F7F3E8] dark:bg-[#121922] text-[#1D2A38] dark:text-[#E9EEF4] transition-colors">
        <LoginScreen
          language={language}
          onLoginSuccess={handleLoginSuccess}
          onBackToLanguage={() => setOnboardingStep('language')}
        />
      </main>
    );
  }

  // --- RENDERING MAIN APP ---
  return (
    <div className="min-h-screen bg-[#F7F3E8] dark:bg-[#121922] text-[#1D2A38] dark:text-[#E9EEF4] flex flex-col font-sans transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar
        currentLanguage={language}
        darkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
        onOpenHelplines={() => setIsHelplinesModalOpen(true)}
        isVaultUnlocked={isVaultUnlocked}
        onSelectTab={handleTabChange}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-2 sm:px-4">
        {activeTab === 'home' && (
          <HomeScreen
            userSession={userSession}
            language={language}
            onSelectTab={handleTabChange}
            onSelectCategory={(cat) => {
              setPendingCategory(cat);
              setActiveTab('browse');
            }}
            onSelectPrompt={(prompt) => {
              setPendingPrompt(prompt);
              setActiveTab('chat');
            }}
            onOpenHelplines={() => setIsHelplinesModalOpen(true)}
            isVaultUnlocked={isVaultUnlocked}
            onSelectLaw={handleSelectLaw}
          />
        )}

        {activeTab === 'browse' && (
          <BrowseLawsScreen
            language={language}
            initialCategory={pendingCategory}
            targetLawId={pendingLawId}
            onClearTargetLawId={() => setPendingLawId(undefined)}
            onAskAiAboutLaw={handleAskAiAboutLaw}
            onOpenHelplines={() => setIsHelplinesModalOpen(true)}
          />
        )}

        {activeTab === 'chat' && (
          <AskAIScreen
            userSession={userSession}
            language={language}
            pendingPrompt={pendingPrompt}
            onClearPendingPrompt={() => setPendingPrompt(undefined)}
            onSaveToVault={handleSaveToVault}
            onOpenHelplines={() => setIsHelplinesModalOpen(true)}
          />
        )}

        {activeTab === 'vault' && (
          <SecureVaultScreen
            language={language}
            userSession={userSession}
            isUnlocked={isVaultUnlocked}
            decryptedEntries={decryptedVaultEntries}
            decryptedFiles={decryptedVaultFiles}
            vaultPassword={vaultPassword}
            onLockVault={handleLockVault}
            onRequestUnlock={() => setIsBiometricModalOpen(true)}
            onEntryAdded={(newEntry) => setDecryptedVaultEntries((prev) => [newEntry, ...prev])}
            onEntryDeleted={(id) => setDecryptedVaultEntries((prev) => prev.filter((e) => e.id !== id))}
            onFileAdded={(newFile) => setDecryptedVaultFiles((prev) => [newFile, ...prev])}
            onFileDeleted={(id) => setDecryptedVaultFiles((prev) => prev.filter((f) => f.id !== id))}
            onOpenHelplines={() => setIsHelplinesModalOpen(true)}
          />
        )}
      </main>

      {/* Bottom Sticky Tab Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        currentLanguage={language}
        isVaultUnlocked={isVaultUnlocked}
      />

      {/* Modals */}
      <LanguageSelectorModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        currentLanguage={language}
        onSelectLanguage={handleSelectLanguage}
      />

      <EmergencyHelplinesModal
        isOpen={isHelplinesModalOpen}
        onClose={() => setIsHelplinesModalOpen(false)}
        language={language}
      />

      <BiometricUnlockModal
        isOpen={isBiometricModalOpen}
        onClose={() => setIsBiometricModalOpen(false)}
        language={language}
        username={userSession.username}
        savedVaultPassword={vaultPassword}
        onUnlockSuccess={handleUnlockVaultSuccess}
      />
    </div>
  );
}
export default App;
