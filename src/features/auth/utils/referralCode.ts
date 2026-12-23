const REFERRAL_CODE_PATTERN = /^[A-Za-z0-9-]{4,32}$/;

export function readReferralCode(search: string): string | undefined {
  const raw = new URLSearchParams(search).get('ref');
  if (raw === null) return undefined;
  const code = raw.trim();
  return REFERRAL_CODE_PATTERN.test(code) ? code : undefined;
}
