import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PARTNER_DOCS_BASE_DIR = path.resolve(__dirname, '../../data/uploads/partner-docs');

export const MAX_PARTNER_DOC_BYTES = 5 * 1024 * 1024; // 5MB per document

export type AllowedDocMimeType =
  | 'application/pdf'
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp';

const MIME_TO_EXT: Record<AllowedDocMimeType, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function isAllowedDocMimeType(mime: string): mime is AllowedDocMimeType {
  return mime === 'application/pdf' || mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/webp';
}

function verifyMagicBytes(buffer: Buffer, mimeType: AllowedDocMimeType): boolean {
  if (buffer.length < 8) return false;

  switch (mimeType) {
    case 'application/pdf':
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    default:
      return false;
  }
}

export function sanitizeFileName(rawName: string): string {
  const base = path.basename(String(rawName || 'document')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const trimmed = base.slice(0, 100);
  return trimmed || 'document';
}

function sanitizePathSegment(raw: string): string {
  const clean = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!clean) {
    throw new Error('Mã định danh tệp không hợp lệ.');
  }
  return clean;
}

export function resolveConfinedPartnerDocPath(storageRelPath: string): string {
  const resolvedBase = path.resolve(PARTNER_DOCS_BASE_DIR);
  const resolvedTarget = path.resolve(resolvedBase, storageRelPath);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Truy cập đường dẫn tệp ngoài phạm vi cho phép.');
  }
  return resolvedTarget;
}

export function savePartnerDocFile(params: {
  partnerId: string;
  docId: string;
  fileName: string;
  mimeType: string;
  contentBase64: string;
}): {
  safeFileName: string;
  mimeType: AllowedDocMimeType;
  sizeBytes: number;
  storageRelPath: string;
} {
  const mime = String(params.mimeType || '').trim().toLowerCase();
  if (!isAllowedDocMimeType(mime)) {
    throw new Error('Định dạng tệp không hợp lệ. Chỉ chấp nhận PDF, JPG, PNG hoặc WEBP.');
  }

  let base64Body = String(params.contentBase64 || '').trim();
  const dataUriPrefixMatch = /^data:[^;]+;base64,/i.exec(base64Body);
  if (dataUriPrefixMatch) {
    base64Body = base64Body.slice(dataUriPrefixMatch[0].length);
  }

  if (!base64Body || !/^[A-Za-z0-9+/=\r\n]+$/.test(base64Body)) {
    throw new Error('Nội dung tệp tải lên không hợp lệ (Base64 malformed).');
  }

  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0) {
    throw new Error('Tệp tải lên rỗng.');
  }
  if (buffer.length > MAX_PARTNER_DOC_BYTES) {
    throw new Error('Kích thước tệp vượt quá giới hạn tối đa 5MB.');
  }

  if (!verifyMagicBytes(buffer, mime)) {
    throw new Error('Nội dung tệp không khớp với định dạng PDF/Ảnh đã khai báo.');
  }

  const safePartnerId = sanitizePathSegment(params.partnerId);
  const safeDocId = sanitizePathSegment(params.docId);
  const ext = MIME_TO_EXT[mime];
  const relPath = path.join(safePartnerId, `${safeDocId}${ext}`);
  const targetAbsPath = resolveConfinedPartnerDocPath(relPath);

  fs.mkdirSync(path.dirname(targetAbsPath), { recursive: true });
  fs.writeFileSync(targetAbsPath, buffer);

  const safeFileName = sanitizeFileName(params.fileName);
  return {
    safeFileName,
    mimeType: mime,
    sizeBytes: buffer.length,
    storageRelPath: relPath.replace(/\\/g, '/'),
  };
}

export function readPartnerDocFile(storageRelPath: string): Buffer {
  const absPath = resolveConfinedPartnerDocPath(storageRelPath);
  if (!fs.existsSync(absPath)) {
    throw new Error('Tệp hồ sơ đối tác không tồn tại trên hệ thống lưu trữ.');
  }
  return fs.readFileSync(absPath);
}

export function deletePartnerDocFile(storageRelPath: string): void {
  try {
    const absPath = resolveConfinedPartnerDocPath(storageRelPath);
    if (fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
    }
  } catch {
    // Ignore cleanup failures
  }
}

export function generateDocId(): string {
  return `DOC-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}
