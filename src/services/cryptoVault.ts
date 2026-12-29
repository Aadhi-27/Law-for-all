/**
 * Client-side AES-GCM (256-bit) encryption using the Web Crypto API
 * Key is derived from the user's password using PBKDF2 (100,000 iterations)
 * Data is NEVER stored as plain text in local storage or IndexedDB.
 */

import {
  EncryptedVaultEntry,
  DecryptedVaultEntry,
  EncryptedVaultFile,
  DecryptedVaultFile,
} from '../types';

// Convert ArrayBuffer to Base64 string safely with chunking for large files
export function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const CHUNK_SIZE = 0x8000; // 32KB chunks to prevent maximum call stack overflow
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const chunk = bytes.subarray(i, Math.min(i + CHUNK_SIZE, bytes.length));
    binary += String.fromCharCode.apply(null, chunk as unknown as number[]);
  }
  return btoa(binary);
}

// Convert Base64 string to Uint8Array
export function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Derive AES-GCM key from password and salt using PBKDF2
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const passwordKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    passwordKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts plain text string using AES-GCM
 */
export async function encryptText(
  plainText: string,
  password: string
): Promise<{ ciphertext: string; iv: string; salt: string }> {
  const enc = new TextEncoder();
  const encodedText = enc.encode(plainText);

  // Generate 16 bytes salt for PBKDF2
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  // Generate 12 bytes IV for AES-GCM
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const key = await deriveKey(password, salt);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    encodedText
  );

  return {
    ciphertext: bufferToBase64(encryptedBuffer),
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
    salt: bufferToBase64(salt.buffer as ArrayBuffer),
  };
}

/**
 * Decrypts AES-GCM ciphertext using the password
 */
export async function decryptText(
  ciphertextBase64: string,
  ivBase64: string,
  saltBase64: string,
  password: string
): Promise<string> {
  const salt = base64ToBuffer(saltBase64);
  const iv = base64ToBuffer(ivBase64);
  const ciphertext = base64ToBuffer(ciphertextBase64);

  const key = await deriveKey(password, salt);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
    },
    key,
    ciphertext as BufferSource
  );

  const dec = new TextDecoder();
  return dec.decode(decryptedBuffer);
}

// -------------------------------------------------------------
// TEXT NOTES STORAGE (localStorage)
// -------------------------------------------------------------

const VAULT_STORAGE_KEY = 'nyaya_saathi_secure_vault_v1';

export function getStoredEncryptedEntries(): EncryptedVaultEntry[] {
  try {
    const data = localStorage.getItem(VAULT_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Failed to read encrypted vault:', err);
    return [];
  }
}

export function saveEncryptedEntries(entries: EncryptedVaultEntry[]): void {
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(entries));
  } catch (err) {
    console.error('Failed to save encrypted vault:', err);
  }
}

export async function createEncryptedVaultEntry(
  title: string,
  category: string,
  content: string,
  password: string
): Promise<EncryptedVaultEntry> {
  const { ciphertext, iv, salt } = await encryptText(content, password);
  const newEntry: EncryptedVaultEntry = {
    id: 'vault_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    title,
    category,
    ciphertext,
    iv,
    salt,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const existing = getStoredEncryptedEntries();
  const updated = [newEntry, ...existing];
  saveEncryptedEntries(updated);
  return newEntry;
}

export async function decryptAllVaultEntries(
  password: string
): Promise<{ success: boolean; entries: DecryptedVaultEntry[]; error?: string }> {
  const stored = getStoredEncryptedEntries();
  if (stored.length === 0) {
    return { success: true, entries: [] };
  }

  const decrypted: DecryptedVaultEntry[] = [];
  try {
    for (const item of stored) {
      const content = await decryptText(item.ciphertext, item.iv, item.salt, password);
      decrypted.push({
        id: item.id,
        title: item.title,
        category: item.category,
        content,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      });
    }
    return { success: true, entries: decrypted };
  } catch (err) {
    return {
      success: false,
      entries: [],
      error: 'Incorrect vault password or corrupted encrypted entry. Decryption failed.',
    };
  }
}

// -------------------------------------------------------------
// SECURE FILE STORAGE & ENCRYPTION (IndexedDB + Web Crypto AES-GCM)
// -------------------------------------------------------------

const IDB_NAME = 'NyayaSaathiVaultDB_v1';
const IDB_STORE_FILES = 'vault_encrypted_files';
const FILE_FALLBACK_KEY = 'nyaya_saathi_vault_files_backup_v1';

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE_FILES)) {
        db.createObjectStore(IDB_STORE_FILES, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveEncryptedFile(file: EncryptedVaultFile): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_FILES, 'readwrite');
      const store = tx.objectStore(IDB_STORE_FILES);
      store.put(file);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('IndexedDB write failed, fallback to localStorage:', err);
    try {
      const existingStr = localStorage.getItem(FILE_FALLBACK_KEY);
      const list: EncryptedVaultFile[] = existingStr ? JSON.parse(existingStr) : [];
      const updated = [file, ...list.filter((f) => f.id !== file.id)];
      localStorage.setItem(FILE_FALLBACK_KEY, JSON.stringify(updated));
    } catch (lsErr) {
      console.error('LocalStorage file backup failed:', lsErr);
    }
  }
}

export async function getAllStoredEncryptedFiles(): Promise<EncryptedVaultFile[]> {
  try {
    const db = await openVaultDB();
    return await new Promise<EncryptedVaultFile[]>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_FILES, 'readonly');
      const store = tx.objectStore(IDB_STORE_FILES);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('IndexedDB read failed, trying localStorage fallback:', err);
    try {
      const existingStr = localStorage.getItem(FILE_FALLBACK_KEY);
      return existingStr ? JSON.parse(existingStr) : [];
    } catch {
      return [];
    }
  }
}

export async function deleteEncryptedFile(id: string): Promise<void> {
  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_FILES, 'readwrite');
      const store = tx.objectStore(IDB_STORE_FILES);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('IndexedDB delete failed:', err);
  }

  try {
    const existingStr = localStorage.getItem(FILE_FALLBACK_KEY);
    if (existingStr) {
      const list: EncryptedVaultFile[] = JSON.parse(existingStr);
      localStorage.setItem(FILE_FALLBACK_KEY, JSON.stringify(list.filter((f) => f.id !== id)));
    }
  } catch (err) {
    console.error('LocalStorage delete failed:', err);
  }
}

/**
 * Encrypts an uploaded File object using AES-GCM 256-bit with PBKDF2 key derivation.
 */
export async function encryptAndStoreFile(
  file: File,
  category: string,
  password: string
): Promise<EncryptedVaultFile> {
  const arrayBuffer = await file.arrayBuffer();

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const key = await deriveKey(password, salt);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    arrayBuffer
  );

  const encryptedFile: EncryptedVaultFile = {
    id: 'file_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
    name: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    category,
    ciphertext: bufferToBase64(encryptedBuffer),
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
    salt: bufferToBase64(salt.buffer as ArrayBuffer),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await saveEncryptedFile(encryptedFile);
  return encryptedFile;
}

/**
 * Decrypts an EncryptedVaultFile using AES-GCM and converts to a readable Data URI.
 */
export async function decryptStoredFile(
  file: EncryptedVaultFile,
  password: string
): Promise<DecryptedVaultFile> {
  const salt = base64ToBuffer(file.salt);
  const iv = base64ToBuffer(file.iv);
  const ciphertext = base64ToBuffer(file.ciphertext);

  const key = await deriveKey(password, salt);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
    },
    key,
    ciphertext as BufferSource
  );

  const base64Data = bufferToBase64(decryptedBuffer);
  const dataUrl = `data:${file.mimeType};base64,${base64Data}`;

  return {
    id: file.id,
    name: file.name,
    size: file.size,
    mimeType: file.mimeType,
    category: file.category,
    dataUrl,
    createdAt: file.createdAt,
    updatedAt: file.updatedAt,
  };
}

/**
 * Decrypts all stored files in the vault.
 */
export async function decryptAllVaultFiles(
  password: string
): Promise<{ success: boolean; files: DecryptedVaultFile[]; error?: string }> {
  try {
    const stored = await getAllStoredEncryptedFiles();
    if (stored.length === 0) {
      return { success: true, files: [] };
    }

    const decryptedList: DecryptedVaultFile[] = [];
    for (const item of stored) {
      try {
        const decrypted = await decryptStoredFile(item, password);
        decryptedList.push(decrypted);
      } catch (fileErr) {
        console.warn(`Failed to decrypt file ${item.name}:`, fileErr);
      }
    }
    return { success: true, files: decryptedList };
  } catch (err: any) {
    return {
      success: false,
      files: [],
      error: 'Failed to decrypt vault documents with provided credentials.',
    };
  }
}

// -------------------------------------------------------------
// NATIVE BIOMETRICS / WEBAUTHN API (Fingerprint / Touch ID / Face ID)
// -------------------------------------------------------------

export interface WebAuthnAuthResult {
  success: boolean;
  method?: 'webauthn_get' | 'webauthn_create' | 'fallback';
  error?: string;
  cancelled?: boolean;
  unsupported?: boolean;
}

/**
 * Checks if a biometric platform authenticator (Touch ID, Face ID, Android Biometric Prompt, Windows Hello) is available.
 */
export async function checkBiometricPlatformAvailable(): Promise<boolean> {
  try {
    if (
      typeof window !== 'undefined' &&
      window.PublicKeyCredential &&
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function'
    ) {
      return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
  } catch (e) {
    console.warn('PublicKeyCredential check error:', e);
  }
  return false;
}

/**
 * Performs real native biometric authentication via WebAuthn API:
 * 1. Calls navigator.credentials.get() using existing platform credential if registered.
 * 2. If no credential exists or assertion triggers registration, calls navigator.credentials.create().
 * 3. Catches NotAllowedError, SecurityError, or cancellations cleanly and informs caller to fallback to password.
 */
export async function authenticateWithWebAuthn(
  username: string = 'citizen'
): Promise<WebAuthnAuthResult> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return {
      success: false,
      unsupported: true,
      error: 'WebAuthn biometric API is not supported on this browser or platform.',
    };
  }

  const isAvailable = await checkBiometricPlatformAvailable();
  if (!isAvailable) {
    return {
      success: false,
      unsupported: true,
      error: 'No biometric platform authenticator (Fingerprint, Touch ID, Face ID) detected on this device.',
    };
  }

  const savedCredId = localStorage.getItem('nyaya_webauthn_cred_id');
  const challenge = window.crypto.getRandomValues(new Uint8Array(32));

  // Case 1: Try credential assertion (navigator.credentials.get)
  if (savedCredId) {
    try {
      const getOptions: CredentialRequestOptions = {
        publicKey: {
          challenge,
          userVerification: 'required',
          allowCredentials: [
            {
              id: base64ToBuffer(savedCredId).buffer as ArrayBuffer,
              type: 'public-key',
              transports: ['internal'],
            },
          ],
          timeout: 60000,
        },
      };

      const assertion = (await navigator.credentials.get(getOptions)) as PublicKeyCredential | null;
      if (assertion) {
        return { success: true, method: 'webauthn_get' };
      }
    } catch (getErr: any) {
      if (getErr.name === 'NotAllowedError') {
        return {
          success: false,
          cancelled: true,
          error: 'Biometric verification was cancelled or timed out.',
        };
      }
      console.warn('Credential assertion failed, trying re-enrollment:', getErr);
      // If credential assertion fails, proceed to create fresh platform credential below
    }
  }

  // Case 2: Register device credential (navigator.credentials.create)
  try {
    const userId = new TextEncoder().encode(username.slice(0, 16) + '_' + Date.now());
    const createOptions: CredentialCreationOptions = {
      publicKey: {
        challenge,
        rp: {
          name: 'Nyaya Saathi Legal Vault',
        },
        user: {
          id: userId,
          name: username || 'citizen',
          displayName: `${username || 'Citizen'} (Nyaya Saathi)`,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },  // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    };

    const newCred = (await navigator.credentials.create(createOptions)) as PublicKeyCredential | null;
    if (newCred && newCred.rawId) {
      localStorage.setItem('nyaya_webauthn_cred_id', bufferToBase64(newCred.rawId));
      return { success: true, method: 'webauthn_create' };
    }
    return { success: false, error: 'Biometric enrollment was not completed.' };
  } catch (createErr: any) {
    if (createErr.name === 'NotAllowedError') {
      return {
        success: false,
        cancelled: true,
        error: 'Biometric scan was cancelled or dismissed.',
      };
    }
    if (createErr.name === 'SecurityError') {
      return {
        success: false,
        unsupported: true,
        error: 'Biometrics blocked by browser security policy. Please use your master password.',
      };
    }
    return {
      success: false,
      error: createErr.message || 'Biometric authentication failed. Falling back to password.',
    };
  }
}

/**
 * Backward-compatible helper for Biometric check
 */
export async function authenticateBiometrics(): Promise<{ success: boolean; method: 'webauthn' | 'fallback' }> {
  const result = await authenticateWithWebAuthn();
  if (result.success) {
    return { success: true, method: 'webauthn' };
  }
  return { success: false, method: 'fallback' };
}
