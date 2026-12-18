/** Light protection only: salted SHA-256 for picture locks and the adult PIN (not strong security). */
const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function sha256Hex(text: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}
export function makeSalt(): string {
  return hex(crypto.getRandomValues(new Uint8Array(12)).buffer);
}
export async function hashSecret(secret: string, salt = makeSalt()): Promise<{ salt: string; hash: string }> {
  return { salt, hash: await sha256Hex(`${salt}:${secret}`) };
}
export async function verifySecret(secret: string, stored: { salt: string; hash: string }): Promise<boolean> {
  return (await sha256Hex(`${stored.salt}:${secret}`)) === stored.hash;
}
export const newId = (): string => crypto.randomUUID();
