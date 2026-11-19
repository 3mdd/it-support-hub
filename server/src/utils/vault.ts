/**
 * IT Support Hub - Encryption Vault Utility
 * Module 2: Access Credentials (AES-256-GCM)
 *
 * SECURITY RULES:
 * - Never log plaintext passwords, keys, or decrypted secrets.
 * - IV is always generated fresh (crypto.randomBytes(12)) per encrypt call.
 * - Auth tag ensures GCM integrity verification on decrypt.
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12; // 96-bit IV — required for GCM

/**
 * Lazily load and validate the encryption key from environment.
 * Throws at call-time (not module load) so the server boots even without credentials enabled.
 */
function getKeyBuffer(): Buffer {
  const rawKey = process.env.CREDENTIAL_ENCRYPTION_KEY;

  if (!rawKey || rawKey.trim() === '') {
    throw new Error('[vault] CREDENTIAL_ENCRYPTION_KEY is not set in environment.');
  }

  // Detect placeholder keys (sequential hex digits — not a real random key)
  if (/^(0123456789abcdef){2,}$/i.test(rawKey.trim())) {
    throw new Error(
      '[vault] CREDENTIAL_ENCRYPTION_KEY appears to be a placeholder. ' +
        'Generate a real key with: node -e "require(\'crypto\').randomBytes(32).toString(\'hex\')" and update server/.env'
    );
  }

  let keyBuffer: Buffer;

  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    // 64-char hex string → 32 bytes
    keyBuffer = Buffer.from(trimmed, 'hex');
  } else {
    // Try base64 → 32 bytes
    keyBuffer = Buffer.from(trimmed, 'base64');
  }

  if (keyBuffer.length !== 32) {
    throw new Error(
      `[vault] CREDENTIAL_ENCRYPTION_KEY must decode to exactly 32 bytes for AES-256. Got ${keyBuffer.length} bytes.`
    );
  }

  return keyBuffer;
}

function getKeyVersion(): string {
  return process.env.CREDENTIAL_KEY_VERSION?.trim() || 'v1';
}

export interface EncryptedPayload {
  encryptedPassword: string; // hex-encoded ciphertext
  encryptionIv: string;      // hex-encoded 12-byte IV
  encryptionAuthTag: string; // hex-encoded 16-byte GCM auth tag
  keyVersion: string;
}

/**
 * Encrypt a plaintext string.
 * Generates a fresh 12-byte random IV on every call.
 */
export function encryptSecret(plainText: string): EncryptedPayload {
  const keyBuffer = getKeyBuffer();
  const iv = crypto.randomBytes(IV_BYTES);

  const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return {
    encryptedPassword: encrypted.toString('hex'),
    encryptionIv: iv.toString('hex'),
    encryptionAuthTag: authTag.toString('hex'),
    keyVersion: getKeyVersion(),
  };
}

/**
 * Decrypt an encrypted payload back to plaintext.
 * Verifies GCM auth tag — throws if tampered.
 */
export function decryptSecret(payload: EncryptedPayload): string {
  const keyBuffer = getKeyBuffer();

  const iv = Buffer.from(payload.encryptionIv, 'hex');
  const authTag = Buffer.from(payload.encryptionAuthTag, 'hex');
  const cipherText = Buffer.from(payload.encryptedPassword, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(cipherText),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}
