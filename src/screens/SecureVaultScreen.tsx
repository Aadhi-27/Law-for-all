import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  Lock,
  Plus,
  Trash2,
  Copy,
  Check,
  FileText,
  AlertCircle,
  Download,
  Fingerprint,
  Upload,
  Eye,
  X,
  FileImage,
  FileCode,
  CheckCircle2,
  Paperclip,
  ExternalLink,
} from 'lucide-react';
import {
  DecryptedVaultEntry,
  DecryptedVaultFile,
  SupportedLanguage,
  UserSession,
} from '../types';
import { UI_TRANSLATIONS } from '../data/languages';
import {
  createEncryptedVaultEntry,
  getStoredEncryptedEntries,
  saveEncryptedEntries,
  encryptAndStoreFile,
  decryptStoredFile,
  deleteEncryptedFile,
  getAllStoredEncryptedFiles,
} from '../services/cryptoVault';
import { LegalDisclaimerBanner } from '../components/LegalDisclaimerBanner';

interface SecureVaultScreenProps {
  language: SupportedLanguage;
  userSession: UserSession;
  isUnlocked: boolean;
  decryptedEntries: DecryptedVaultEntry[];
  decryptedFiles: DecryptedVaultFile[];
  vaultPassword?: string;
  onLockVault: () => void;
  onRequestUnlock: () => void;
  onEntryAdded: (newDecrypted: DecryptedVaultEntry) => void;
  onEntryDeleted: (id: string) => void;
  onFileAdded: (newFile: DecryptedVaultFile) => void;
  onFileDeleted: (id: string) => void;
  onOpenHelplines: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export const SecureVaultScreen: React.FC<SecureVaultScreenProps> = ({
  language,
  userSession,
  isUnlocked,
  decryptedEntries,
  decryptedFiles,
  vaultPassword,
  onLockVault,
  onRequestUnlock,
  onEntryAdded,
  onEntryDeleted,
  onFileAdded,
  onFileDeleted,
  onOpenHelplines,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  // Active view tab: 'files' or 'notes'
  const [activeVaultTab, setActiveVaultTab] = useState<'files' | 'notes'>('files');

  // New Note State
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('FIR / Police Record');
  const [noteContent, setNoteContent] = useState('');

  // New File Upload State
  const [isAddingFile, setIsAddingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileCategory, setFileCategory] = useState('FIR / Police Station Document');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Common UI State
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // File Preview Modal State
  const [previewingFile, setPreviewingFile] = useState<DecryptedVaultFile | null>(null);

  const noteCategories = [
    'FIR / Police Record',
    'Rental Agreement & Deposit',
    'Consumer Grievance Draft',
    'Workplace / POSH Note',
    'Cyber Scam Evidence',
    'Property & Land Claim',
    'Personal Legal Diary',
  ];

  const fileCategories = [
    'FIR / Police Station Document',
    'Rental Lease & Deposit Agreement',
    'Consumer Grievance Evidence',
    'Cyber Crime / Screenshot Evidence',
    'Property Deed / Land Registry',
    'Court Summon / Legal Notice',
    'Medical & Insurance Claim',
    'Personal Legal Document',
  ];

  // Handle Note Save
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!noteTitle.trim() || !noteContent.trim()) {
      setErrorMessage('Please provide both a title and content for your note.');
      return;
    }

    if (!vaultPassword) {
      setErrorMessage('Vault encryption key is not loaded. Please re-authenticate.');
      return;
    }

    setIsEncrypting(true);
    try {
      const encrypted = await createEncryptedVaultEntry(
        noteTitle.trim(),
        noteCategory,
        noteContent.trim(),
        vaultPassword
      );

      const decrypted: DecryptedVaultEntry = {
        id: encrypted.id,
        title: encrypted.title,
        category: encrypted.category,
        content: noteContent.trim(),
        createdAt: encrypted.createdAt,
        updatedAt: encrypted.updatedAt,
      };

      onEntryAdded(decrypted);
      setNoteTitle('');
      setNoteContent('');
      setIsAddingNote(false);
      setSuccessMessage('Note encrypted with AES-256 and securely saved.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Encryption error: ' + (err.message || 'Failed to encrypt note.'));
    } finally {
      setIsEncrypting(false);
    }
  };

  // Handle File Upload & Encryption
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSaveFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!selectedFile) {
      setErrorMessage('Please select a file to encrypt and store.');
      return;
    }

    if (!vaultPassword) {
      setErrorMessage('Vault key is not unlocked. Please re-authenticate.');
      return;
    }

    // Guard max file size (e.g., 20 MB for smooth browser crypto)
    if (selectedFile.size > 20 * 1024 * 1024) {
      setErrorMessage('File size exceeds 20MB limit for browser-side encryption.');
      return;
    }

    setIsEncrypting(true);
    try {
      // Encrypt with Web Crypto AES-GCM 256-bit and persist to IndexedDB
      const encrypted = await encryptAndStoreFile(selectedFile, fileCategory, vaultPassword);
      // Decrypt to in-memory representation for immediate viewing
      const decrypted = await decryptStoredFile(encrypted, vaultPassword);

      onFileAdded(decrypted);
      setSelectedFile(null);
      setIsAddingFile(false);
      setSuccessMessage(`"${selectedFile.name}" encrypted with AES-256 and stored safely.`);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('File encryption error: ' + (err.message || 'Failed to encrypt file.'));
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleDeleteFile = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this encrypted document?')) {
      return;
    }
    try {
      await deleteEncryptedFile(id);
      onFileDeleted(id);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleDeleteNote = (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this note?')) {
      return;
    }
    const rawStored = getStoredEncryptedEntries();
    const filtered = rawStored.filter((e) => e.id !== id);
    saveEncryptedEntries(filtered);
    onEntryDeleted(id);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export Full Encrypted Backup (JSON including notes and file metadata)
  const handleExportEncryptedBackup = async () => {
    const rawStoredNotes = getStoredEncryptedEntries();
    const rawStoredFiles = await getAllStoredEncryptedFiles();

    const backupPayload = {
      app: 'Nyaya Saathi',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      encryptionStandard: 'AES-GCM-256-PBKDF2-100K',
      notes: rawStoredNotes,
      files: rawStoredFiles,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `nyaya_saathi_encrypted_vault_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Helper to determine icon for file type
  const renderFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <FileImage className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    }
    if (mimeType.includes('pdf')) {
      return <FileText className="w-5 h-5 text-red-600 dark:text-red-400" />;
    }
    if (mimeType.includes('text') || mimeType.includes('json')) {
      return <FileCode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
    }
    return <Paperclip className="w-5 h-5 text-[#2F6F6B] dark:text-[#52B4AE]" />;
  };

  // -----------------------------------------------------------------
  // VIEW: VAULT LOCKED
  // -----------------------------------------------------------------
  if (!isUnlocked) {
    return (
      <div className="pb-24 pt-6 px-4 max-w-md mx-auto text-center space-y-5">
        <div className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl p-8 border border-[#C89B3C]/30 paper-shadow">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] flex items-center justify-center mb-4 border border-[#2F6F6B]/20">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="font-serif-doc text-2xl font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
            {t.vaultLockedTitle}
          </h2>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-2 leading-relaxed">
            {t.vaultSubtitle}
          </p>

          <div className="p-3 my-4 rounded-xl bg-[#F7F3E8] dark:bg-[#151D27] border border-[#C89B3C]/20 text-[11px] text-[#1D2A38]/80 dark:text-[#CBD5E1] text-left space-y-1.5">
            <p className="font-semibold text-[#2F6F6B] dark:text-[#52B4AE] flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Native WebAuthn Biometrics & AES-GCM-256</span>
            </p>
            <p>
              Your legal documents, FIR records, and evidence images are client-side encrypted using Web Crypto API. Only your device fingerprint or master password can decrypt them.
            </p>
          </div>

          <button
            onClick={onRequestUnlock}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#2F6F6B] hover:bg-[#265b57] text-white font-bold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center space-x-2"
          >
            <Fingerprint className="w-5 h-5" />
            <span>{t.biometricUnlockBtn}</span>
          </button>
        </div>

        <LegalDisclaimerBanner language={language} onOpenHelplines={onOpenHelplines} />
      </div>
    );
  }

  // -----------------------------------------------------------------
  // VIEW: VAULT UNLOCKED
  // -----------------------------------------------------------------
  return (
    <div className="pb-24 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Top Header Controls Bar */}
      <div className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl p-4 sm:p-5 border border-[#C89B3C]/30 paper-shadow flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-serif-doc text-xl font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
              {t.vaultTitle}
            </h2>
          </div>
          <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] mt-0.5">
            Decrypted in-memory • {decryptedFiles.length} file{decryptedFiles.length === 1 ? '' : 's'}, {decryptedEntries.length} note{decryptedEntries.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportEncryptedBackup}
            className="p-2 rounded-xl border border-[#C89B3C]/30 text-[#1D2A38]/80 dark:text-[#CBD5E1] hover:bg-[#F7F3E8] dark:hover:bg-[#283648] text-xs transition-colors"
            title="Export Encrypted Vault Backup (JSON)"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onLockVault}
            className="px-3 py-1.5 rounded-xl bg-[#B23A3A]/15 hover:bg-[#B23A3A]/25 text-[#B23A3A] dark:text-[#F87171] font-semibold text-xs flex items-center space-x-1.5 transition-colors active:scale-95"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{t.lockVaultBtn}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-2xl bg-[#B23A3A]/10 border border-[#B23A3A]/30 text-[#B23A3A] dark:text-[#F87171] text-xs flex items-center space-x-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Persistent Disclaimer */}
      <LegalDisclaimerBanner language={language} onOpenHelplines={onOpenHelplines} />

      {/* Vault Category Navigation Tabs */}
      <div className="flex rounded-2xl p-1 bg-[#F7F3E8] dark:bg-[#151D27] border border-[#C89B3C]/25 text-xs font-semibold">
        <button
          onClick={() => setActiveVaultTab('files')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center space-x-2 ${
            activeVaultTab === 'files'
              ? 'bg-[#2F6F6B] text-white shadow-2xs font-bold'
              : 'text-[#1D2A38]/70 dark:text-[#9EABB8] hover:text-[#1D2A38]'
          }`}
        >
          <Paperclip className="w-3.5 h-3.5" />
          <span>Documents & Files ({decryptedFiles.length})</span>
        </button>

        <button
          onClick={() => setActiveVaultTab('notes')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center space-x-2 ${
            activeVaultTab === 'notes'
              ? 'bg-[#2F6F6B] text-white shadow-2xs font-bold'
              : 'text-[#1D2A38]/70 dark:text-[#9EABB8] hover:text-[#1D2A38]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Legal Notes ({decryptedEntries.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DOCUMENTS & FILES STORAGE                                         */}
      {/* ========================================================================= */}
      {activeVaultTab === 'files' && (
        <div className="space-y-3.5">
          {/* Add / Upload File Section */}
          {!isAddingFile ? (
            <button
              onClick={() => setIsAddingFile(true)}
              className="w-full py-3.5 rounded-2xl border-2 border-dashed border-[#2F6F6B]/40 hover:border-[#2F6F6B] bg-[#2F6F6B]/5 hover:bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] font-bold text-xs flex items-center justify-center space-x-2 transition-all active:scale-99"
            >
              <Upload className="w-4 h-4" />
              <span>Upload & Encrypt Document (PDF, Images, Notes)</span>
            </button>
          ) : (
            <form
              onSubmit={handleSaveFile}
              className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl p-5 border border-[#2F6F6B]/40 shadow-md space-y-4 paper-shadow animate-in fade-in"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#C89B3C]/20">
                <span className="font-serif-doc font-bold text-sm text-[#1D2A38] dark:text-[#E9EEF4] flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-[#2F6F6B]" />
                  <span>Encrypt & Store Document / Evidence</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFile(false);
                    setSelectedFile(null);
                  }}
                  className="text-xs text-[#1D2A38]/50 hover:text-[#1D2A38] dark:text-[#9EABB8]"
                >
                  Cancel
                </button>
              </div>

              {/* Drag-and-Drop / File Picker Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 rounded-2xl border-2 border-dashed cursor-pointer text-center transition-all ${
                  isDragging
                    ? 'border-[#2F6F6B] bg-[#2F6F6B]/15 scale-[1.01]'
                    : selectedFile
                    ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-[#C89B3C]/40 bg-[#F7F3E8]/70 dark:bg-[#151D27] hover:border-[#2F6F6B]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.doc,.docx"
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="space-y-1">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-sm text-[#1D2A38] dark:text-[#E9EEF4]">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[#1D2A38]/60 dark:text-[#9EABB8]">
                      {formatBytes(selectedFile.size)} • {selectedFile.type || 'Document'}
                    </p>
                    <span className="inline-block text-[11px] text-[#2F6F6B] dark:text-[#52B4AE] font-semibold underline mt-1">
                      Click to choose a different file
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="font-semibold text-xs text-[#1D2A38] dark:text-[#E9EEF4]">
                      Drag and drop your file here, or browse
                    </p>
                    <p className="text-[11px] text-[#1D2A38]/60 dark:text-[#9EABB8]">
                      Supports PDFs, FIR Evidence Images, Screenshots, Lease Documents, and Text
                    </p>
                  </div>
                )}
              </div>

              {/* Category Picker */}
              <div>
                <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                  Document Category
                </label>
                <select
                  value={fileCategory}
                  onChange={(e) => setFileCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-xs text-[#1D2A38] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                >
                  {fileCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isEncrypting || !selectedFile}
                className="w-full py-2.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-50 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2 active:scale-98 transition-all"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isEncrypting ? 'Encrypting with AES-256...' : 'Encrypt & Store in Vault'}</span>
              </button>
            </form>
          )}

          {/* Files List */}
          <div className="space-y-2.5">
            {decryptedFiles.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-3xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/30">
                <Paperclip className="w-10 h-10 text-[#C89B3C] mx-auto mb-2 opacity-70" />
                <p className="font-serif-doc font-bold text-sm text-[#1D2A38] dark:text-[#E9EEF4]">
                  No encrypted documents stored yet
                </p>
                <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] max-w-xs mx-auto mt-1">
                  Upload police complaints, rental contracts, bills, or photo evidence to protect them with 256-bit encryption.
                </p>
              </div>
            ) : (
              decryptedFiles.map((file) => (
                <div
                  key={file.id}
                  className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-2xl p-3.5 sm:p-4 border border-[#C89B3C]/30 paper-shadow space-y-2 hover:border-[#2F6F6B] transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-3 min-w-0">
                      <div className="p-2.5 rounded-xl bg-[#F7F3E8] dark:bg-[#151D27] border border-[#C89B3C]/20 shrink-0">
                        {renderFileIcon(file.mimeType)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#2F6F6B]/15 text-[#2F6F6B] dark:text-[#52B4AE] font-semibold">
                          {file.category}
                        </span>
                        <h4
                          onClick={() => setPreviewingFile(file)}
                          className="font-serif-doc font-bold text-sm sm:text-base text-[#1D2A38] dark:text-[#E9EEF4] truncate mt-1 cursor-pointer hover:text-[#2F6F6B] dark:hover:text-[#52B4AE] transition-colors"
                          title={file.name}
                        >
                          {file.name}
                        </h4>
                        <p className="text-[11px] text-[#1D2A38]/60 dark:text-[#9EABB8] mt-0.5">
                          {formatBytes(file.size)} • Uploaded {new Date(file.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons: Preview, Download, Delete */}
                    <div className="flex items-center space-x-1 shrink-0 pt-1">
                      <button
                        onClick={() => setPreviewingFile(file)}
                        className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#2F6F6B] dark:text-[#52B4AE] transition-colors"
                        title="Preview Document"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <a
                        href={file.dataUrl}
                        download={file.name}
                        className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#1D2A38]/70 dark:text-[#9EABB8] transition-colors"
                        title="Download Decrypted File"
                      >
                        <Download className="w-4 h-4" />
                      </a>

                      <button
                        onClick={() => handleDeleteFile(file.id)}
                        className="p-1.5 rounded-lg hover:bg-[#B23A3A]/10 text-[#B23A3A] transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#1D2A38]/50 dark:text-[#9EABB8]/60 pt-1 border-t border-[#C89B3C]/15">
                    <button
                      onClick={() => setPreviewingFile(file)}
                      className="font-semibold text-[#2F6F6B] dark:text-[#52B4AE] hover:underline flex items-center space-x-1"
                    >
                      <span>Preview File</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                    <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-mono">
                      <ShieldCheck className="w-3 h-3" />
                      <span>AES-GCM-256</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LEGAL NOTES STORAGE                                               */}
      {/* ========================================================================= */}
      {activeVaultTab === 'notes' && (
        <div className="space-y-3.5">
          {!isAddingNote ? (
            <button
              onClick={() => setIsAddingNote(true)}
              className="w-full py-3 rounded-2xl border-2 border-dashed border-[#2F6F6B]/40 hover:border-[#2F6F6B] bg-[#2F6F6B]/5 hover:bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] font-bold text-xs flex items-center justify-center space-x-2 transition-all active:scale-99"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addNewEntryBtn}</span>
            </button>
          ) : (
            <form
              onSubmit={handleSaveNote}
              className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl p-5 border border-[#2F6F6B]/40 shadow-md space-y-3.5 paper-shadow animate-in fade-in"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#C89B3C]/20">
                <span className="font-serif-doc font-bold text-sm text-[#1D2A38] dark:text-[#E9EEF4]">
                  New Encrypted Legal Note
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingNote(false)}
                  className="text-xs text-[#1D2A38]/50 hover:text-[#1D2A38] dark:text-[#9EABB8]"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                  Title / Case Reference
                </label>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={t.entryTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-xs sm:text-sm text-[#1D2A38] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                  {t.entryCategoryLabel}
                </label>
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-xs text-[#1D2A38] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2F6F6B]"
                >
                  {noteCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D2A38] dark:text-[#E9EEF4] mb-1">
                  Document Content (Encrypted with AES-256)
                </label>
                <textarea
                  required
                  rows={4}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={t.entryContentPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/30 bg-white dark:bg-[#151D27] text-xs sm:text-sm text-[#1D2A38] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2F6F6B] font-mono leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isEncrypting}
                className="w-full py-2.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] disabled:opacity-50 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2 active:scale-98 transition-all"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isEncrypting ? 'Encrypting with AES-256...' : t.saveEncryptedBtn}</span>
              </button>
            </form>
          )}

          {/* Notes List */}
          <div className="space-y-3">
            {decryptedEntries.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-3xl bg-[#FFFDF7] dark:bg-[#19232F] border border-[#C89B3C]/30">
                <FileText className="w-10 h-10 text-[#C89B3C] mx-auto mb-2 opacity-70" />
                <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8] max-w-xs mx-auto">
                  {t.noEntriesText}
                </p>
              </div>
            ) : (
              decryptedEntries.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFDF7] dark:bg-[#19232F] rounded-2xl p-4 border border-[#C89B3C]/30 paper-shadow space-y-2 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#2F6F6B]/15 text-[#2F6F6B] dark:text-[#52B4AE] font-semibold">
                        {item.category}
                      </span>
                      <h3 className="font-serif-doc font-bold text-base text-[#1D2A38] dark:text-[#E9EEF4] mt-1">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => handleCopy(item.content, item.id)}
                        className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#1D2A38]/60 dark:text-[#9EABB8] transition-colors"
                        title={t.copyText}
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => handleDeleteNote(item.id)}
                        className="p-1.5 rounded-lg hover:bg-[#B23A3A]/10 text-[#B23A3A] transition-colors"
                        title={t.deleteBtn}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F7F3E8]/80 dark:bg-[#151D27] border border-[#C89B3C]/20 text-xs text-[#1D2A38] dark:text-[#CBD5E1] whitespace-pre-wrap font-sans leading-relaxed">
                    {item.content}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-[#1D2A38]/50 dark:text-[#9EABB8]/60 pt-1">
                    <span>Created {new Date(item.createdAt).toLocaleDateString()}</span>
                    <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-mono">
                      <ShieldCheck className="w-3 h-3" />
                      <span>AES-GCM-256</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FILE PREVIEW MODAL                                                       */}
      {/* ========================================================================= */}
      {previewingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl max-h-[90vh] bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/30 shadow-2xl flex flex-col overflow-hidden paper-shadow">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#C89B3C]/20 flex items-center justify-between gap-3 bg-[#F7F3E8] dark:bg-[#151D27]">
              <div className="min-w-0 flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-white dark:bg-[#19232F] border border-[#C89B3C]/20 shrink-0">
                  {renderFileIcon(previewingFile.mimeType)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif-doc font-bold text-sm sm:text-base text-[#1D2A38] dark:text-[#E9EEF4] truncate">
                    {previewingFile.name}
                  </h3>
                  <div className="flex items-center space-x-2 text-[11px] text-[#1D2A38]/60 dark:text-[#9EABB8]">
                    <span>{formatBytes(previewingFile.size)}</span>
                    <span>•</span>
                    <span className="text-[#2F6F6B] dark:text-[#52B4AE] font-semibold">
                      {previewingFile.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <a
                  href={previewingFile.dataUrl}
                  download={previewingFile.name}
                  className="px-3 py-1.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] text-white text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  onClick={() => setPreviewingFile(null)}
                  className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-[#1D2A38]/60 dark:text-[#9EABB8] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Viewer Content Body */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[300px] bg-[#121922]/5 dark:bg-black/20">
              {previewingFile.mimeType.startsWith('image/') ? (
                <img
                  src={previewingFile.dataUrl}
                  alt={previewingFile.name}
                  className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain border border-[#C89B3C]/20 shadow-md"
                />
              ) : previewingFile.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewingFile.dataUrl}
                  title={previewingFile.name}
                  className="w-full h-[65vh] rounded-xl border border-[#C89B3C]/20 bg-white"
                />
              ) : (
                <div className="w-full h-full p-4 rounded-xl bg-[#FFFDF7] dark:bg-[#151D27] border border-[#C89B3C]/20 text-xs font-mono text-[#1D2A38] dark:text-[#CBD5E1] whitespace-pre-wrap overflow-auto max-h-[60vh] leading-relaxed">
                  {/* For text files, show base64 decoded preview if possible */}
                  {atob(previewingFile.dataUrl.split(',')[1] || '')}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-[#C89B3C]/20 bg-[#F7F3E8] dark:bg-[#151D27] flex items-center justify-between text-xs text-[#1D2A38]/60 dark:text-[#9EABB8]">
              <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-mono text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Encrypted AES-GCM 256-bit • Client-Side Only</span>
              </span>
              <button
                onClick={() => setPreviewingFile(null)}
                className="px-3 py-1 rounded-lg text-xs font-semibold text-[#1D2A38] dark:text-white hover:underline"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
