import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import type { Profile } from '../progression';
import { migrateProfile } from './migrate';

/** Save code = `RC1.` + base64url(deflate(profile JSON)) + `.` + CRC32 (8 hex). */
const PREFIX = 'RC1';

function crc32(data: Uint8Array): string {
  let c: number;
  let crc = 0xffffffff;
  for (let n = 0; n < data.length; n++) {
    c = (crc ^ data[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeSaveCode(profile: Profile): string {
  const packed = deflateSync(strToU8(JSON.stringify(profile)), { level: 9 });
  return `${PREFIX}.${toBase64Url(packed)}.${crc32(packed)}`;
}

export class SaveCodeError extends Error {
  constructor(readonly code: 'format' | 'checksum' | 'data') {
    super(`Invalid save code (${code})`);
  }
}

export function decodeSaveCode(code: string): Profile {
  const parts = code.trim().replace(/\s+/g, '').split('.');
  if (parts.length !== 3 || parts[0] !== PREFIX) throw new SaveCodeError('format');
  let packed: Uint8Array;
  try {
    packed = fromBase64Url(parts[1]);
  } catch {
    throw new SaveCodeError('format');
  }
  if (crc32(packed) !== parts[2].toLowerCase()) throw new SaveCodeError('checksum');
  try {
    return migrateProfile(JSON.parse(strFromU8(inflateSync(packed))));
  } catch {
    throw new SaveCodeError('data');
  }
}

/** QR codes hold about 2.9 KB; longer codes should be moved as a file instead. */
export const QR_MAX_CHARS = 2400;
