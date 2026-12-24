// 口令需与 christmas-app/src/data/siteConfig.json 中的 passphrases 保持同步。
export const SECRET_PASSPHRASES = ['1225', '/christmas'];

export const CHRISTMAS_TARGET_PATH = '/christmas/';

export function matchesSecretPassphrase(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return false;
  return SECRET_PASSPHRASES.some((passphrase) => passphrase.toLowerCase() === normalized);
}
