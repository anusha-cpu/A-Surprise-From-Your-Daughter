/**
 * Client-side AES-GCM 256-bit encryption utilities using the browser's Web Crypto API.
 * Passwords are never stored anywhere; keys stay non-extractable in memory only.
 */

export const VAULT_ITERATIONS = 150000;
export const VAULT_CANARY_TEXT = 'journey-two-souls-private-vault-verified';

export interface CipherPayload {
  iv: string; // Base64
  data: string; // Base64
}

export interface VaultMeta {
  version: 1;
  folderName: string;
  hint: string;
  salt: string; // Base64 (16 bytes)
  iterations: number;
  canary: CipherPayload;
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedVaultItem {
  id: string;
  mimeType: string;
  addedAt: string;
  /** Encrypted JSON containing { title, dateLabel, description, fileName } */
  metaCipher: CipherPayload;
  /** Key in IndexedDB holding raw encrypted image payload { iv, bytes } */
  blobStorageKey: string;
}

export interface VaultStoreRecord {
  meta: VaultMeta;
  items: EncryptedVaultItem[];
}

export interface DecryptedVaultItemMeta {
  title: string;
  dateLabel: string;
  description: string;
  fileName: string;
}

export interface UnlockedVaultItem extends DecryptedVaultItemMeta {
  id: string;
  mimeType: string;
  addedAt: string;
  objectUrl: string;
  blobStorageKey: string;
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function generateSalt(byteLength = 16): Uint8Array<ArrayBuffer> {
  const salt = new Uint8Array(new ArrayBuffer(byteLength));
  crypto.getRandomValues(salt);
  return salt;
}

export function generateIv(): Uint8Array<ArrayBuffer> {
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(iv);
  return iv;
}

export async function deriveVaultKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number = VAULT_ITERATIONS
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptString(
  key: CryptoKey,
  plaintext: string
): Promise<CipherPayload> {
  const iv = generateIv();
  const encoder = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );
  return {
    iv: arrayBufferToBase64(iv.buffer),
    data: arrayBufferToBase64(encrypted)
  };
}

export async function decryptString(
  key: CryptoKey,
  payload: CipherPayload
): Promise<string> {
  const iv = new Uint8Array(base64ToArrayBuffer(payload.iv));
  const data = base64ToArrayBuffer(payload.data);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
  return new TextDecoder().decode(decrypted);
}

export async function encryptBytes(
  key: CryptoKey,
  plainBytes: ArrayBuffer
): Promise<{ iv: string; cipherBytes: ArrayBuffer }> {
  const iv = generateIv();
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plainBytes
  );
  return {
    iv: arrayBufferToBase64(iv.buffer),
    cipherBytes: encrypted
  };
}

export async function decryptBytes(
  key: CryptoKey,
  ivB64: string,
  cipherBytes: ArrayBuffer
): Promise<ArrayBuffer> {
  const iv = new Uint8Array(base64ToArrayBuffer(ivB64));
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBytes
  );
}

export async function createVaultMeta(
  password: string,
  folderName: string,
  hint: string
): Promise<{ meta: VaultMeta; key: CryptoKey }> {
  const salt = generateSalt(16);
  const key = await deriveVaultKey(password, salt, VAULT_ITERATIONS);
  const canary = await encryptString(key, VAULT_CANARY_TEXT);
  const now = new Date().toISOString();
  const meta: VaultMeta = {
    version: 1,
    folderName: folderName.trim() || 'Private Keepsake Folder',
    hint: hint.trim(),
    salt: arrayBufferToBase64(salt.buffer),
    iterations: VAULT_ITERATIONS,
    canary,
    createdAt: now,
    updatedAt: now
  };
  return { meta, key };
}

export async function unlockVaultWithPassword(
  meta: VaultMeta,
  password: string
): Promise<CryptoKey | null> {
  try {
    const salt = new Uint8Array(base64ToArrayBuffer(meta.salt));
    const key = await deriveVaultKey(password, salt, meta.iterations || VAULT_ITERATIONS);
    const result = await decryptString(key, meta.canary);
    if (result !== VAULT_CANARY_TEXT) return null;
    return key;
  } catch {
    return null;
  }
}

export function isAllowedImageMime(mime: string): boolean {
  return ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'].includes(
    mime.toLowerCase()
  );
}
