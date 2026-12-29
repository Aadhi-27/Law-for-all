export type SupportedLanguage = 
  | 'en' 
  | 'hi' 
  | 'ta' 
  | 'te' 
  | 'bn' 
  | 'mr' 
  | 'gu' 
  | 'kn';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  script: string;
  speechCode: string;
  flagSymbol: string;
}

export type LawCategory =
  | 'constitutional'
  | 'consumer'
  | 'traffic'
  | 'tenant'
  | 'workplace'
  | 'cybercrime'
  | 'women_safety'
  | 'rti';

export interface LawItem {
  id: string;
  title: string;
  actName: string;
  sectionOrArticle: string;
  category: LawCategory;
  originalTextSnippet: string;
  simpleExplanation: string;
  practicalExample: string;
  whatYouShouldDo: string[];
  keyRights: string[];
  helpline?: string;
  sourceDoc?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: SupportedLanguage;
  sourceCitations?: string[];
  isSpeaking?: boolean;
}

export interface EncryptedVaultEntry {
  id: string;
  title: string;
  category: string;
  ciphertext: string; // Base64
  iv: string;         // Base64
  salt: string;       // Base64
  createdAt: string;
  updatedAt: string;
}

export interface DecryptedVaultEntry {
  id: string;
  title: string;
  category: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedVaultFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  category: string;
  ciphertext: string; // Base64
  iv: string;         // Base64
  salt: string;       // Base64
  createdAt: string;
  updatedAt: string;
}

export interface DecryptedVaultFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  category: string;
  dataUrl: string;    // Decrypted base64 data URI for preview and download
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  isLoggedIn: boolean;
  mobileNumber: string;
  username: string;
  selectedLanguage: SupportedLanguage;
  biometricsEnabled: boolean;
  hasVaultPassword: boolean;
}

export type ActiveTab = 'home' | 'browse' | 'videos' | 'chat' | 'vault';

export interface LawStoryScene {
  id: string;
  title: string;
  characterRole: string; // e.g. "Citizen Priya", "Landlord Sharma", "AI Nyaya Saathi", "Sub-Inspector Verma"
  characterType: 'citizen_female' | 'citizen_male' | 'police' | 'judge' | 'landlord' | 'scammer' | 'officer' | 'advocate';
  dialogue: string;
  visualSetting: 'courtroom' | 'police_station' | 'apartment' | 'traffic' | 'cyber_desk' | 'office' | 'school' | 'market';
  settingDescription: string;
  legalBadge: string; // e.g. "Section 43 BNSS / 46(4) CrPC"
  narration: Record<SupportedLanguage, string>; // Multilingual audio narration tracks
}

export interface LawStoryVideo {
  lawId: string;
  title: string;
  actName: string;
  sectionOrArticle: string;
  category: LawCategory;
  tagline: string;
  summary: string;
  durationEstimate: string;
  scenes: LawStoryScene[];
  keyTakeaways: string[];
  helpline?: string;
}
