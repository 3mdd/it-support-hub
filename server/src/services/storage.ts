import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { config } from '../config.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
]);

const EXTENSION_MAP: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

/**
 * Verify file header magic bytes to prevent MIME-type spoofing
 */
export function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  // PDF: %PDF (0x25, 0x50, 0x44, 0x46)
  if (mimeType === 'application/pdf') {
    return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
  }

  // PNG: \x89PNG (0x89, 0x50, 0x4E, 0x47)
  if (mimeType === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }

  // JPEG: \xFF\xD8\xFF
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  // WebP: RIFF (bytes 0-3) and WEBP (bytes 8-11)
  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  return false;
}

export function isAllowedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.has(mimeType.toLowerCase());
}

export interface StoredAttachmentResult {
  originalFilename: string;
  storedFilename: string;
  relativePath: string;
  absolutePath: string;
  mimeType: string;
  fileSizeBytes: bigint;
  sha256Hash: string;
}

/**
 * Move uploaded file from temporary staging into secure permanent storage
 */
export async function persistStagedAttachment(
  stagedPath: string,
  originalFilename: string,
  mimeType: string
): Promise<StoredAttachmentResult> {
  const fileBuffer = await fs.promises.readFile(stagedPath);

  // Validate magic bytes
  if (!validateMagicBytes(fileBuffer, mimeType)) {
    await fs.promises.unlink(stagedPath).catch(() => {});
    throw new Error('File content does not match reported MIME type. Upload rejected.');
  }

  // Calculate SHA-256 hash
  const sha256Hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

  // Format directory: data-collection/YYYY/MM
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const targetDir = path.join(config.storageRootPath, 'data-collection', year, month);

  await fs.promises.mkdir(targetDir, { recursive: true });

  const ext = EXTENSION_MAP[mimeType.toLowerCase()] || path.extname(originalFilename) || '.bin';
  const fileUuid = crypto.randomUUID();
  const storedFilename = `${fileUuid}${ext}`;
  const finalAbsolutePath = path.join(targetDir, storedFilename);

  // Atomic move from staging to final location
  try {
    await fs.promises.rename(stagedPath, finalAbsolutePath);
  } catch (err) {
    // Fallback for cross-device moves
    await fs.promises.copyFile(stagedPath, finalAbsolutePath);
    await fs.promises.unlink(stagedPath).catch(() => {});
  }

  const relativePath = path.relative(config.storageRootPath, finalAbsolutePath).replace(/\\/g, '/');

  return {
    originalFilename,
    storedFilename,
    relativePath,
    absolutePath: finalAbsolutePath,
    mimeType,
    fileSizeBytes: BigInt(fileBuffer.length),
    sha256Hash,
  };
}

/**
 * Resolve absolute path for an attachment relative to STORAGE_ROOT_PATH
 */
export function resolveAttachmentPath(relativePath: string): string {
  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  return path.join(config.storageRootPath, normalized);
}
