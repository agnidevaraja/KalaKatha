/**
 * The permanent admins. Everybody can read the files of a website, so their addresses are not
 * written here, only a fingerprint of each. The addresses are in firestore.rules, which alone
 * decide who is an admin. This list only decides which buttons are shown.
 */
const FINGERPRINTS = new Set([3584094127, 1244777974, 3010400502]);

function fingerprint(text: string): number {
  let value = 5381;
  for (const letter of text) value = (value * 33 + letter.charCodeAt(0)) % 4294967291;
  return value;
}

export const isPermanentAdminEmail = (email: string | null | undefined): boolean =>
  FINGERPRINTS.has(fingerprint((email || '').trim().toLowerCase()));
