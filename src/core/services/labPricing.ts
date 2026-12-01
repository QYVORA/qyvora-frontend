/**
 * Canonical CP pricing for premium lab scenarios.
 *
 * Scenario IDs are the unlock resource. Lab cards use `labId` for discovery, so
 * this file owns both the canonical scenario price table and the scenario→lab
 * mapping. Server catalogue prices remain authoritative at purchase time; these
 * values are the client fallback and the source used to label premium Labs.
 */
export const PREMIUM_LAB_PRICES: Record<string, number> = {
  'privesc-005': 150,
  'privesc-009': 150,
  'privesc-010': 150,
  'sqli-time-1': 200,
  'sqli-second-1': 200,
  'osint-full-1': 200,
  'kc-web-1': 300,
  'pwd-crack-shadow-extract': 150,
  'pwd-crack-multi-hash': 150,
  'wac-bola-1': 150,
  'api-ssrf-1': 200,
};

export const PREMIUM_LAB_SCENARIOS = new Set(Object.keys(PREMIUM_LAB_PRICES));

const SCENARIO_LAB_PREFIXES: Array<[prefix: string, labId: string]> = [
  ['privesc-', 'privesc'],
  ['pwd-', 'passwords'],
  ['sqli-', 'sqli'],
  ['osint-', 'osint'],
  ['kc-', 'killchain'],
  ['wac-', 'web-access-control'],
  ['api-', 'api-security'],
];

const PREMIUM_LAB_IDS = new Set(
  Object.keys(PREMIUM_LAB_PRICES)
    .map((scenarioId) => getPremiumLabId(scenarioId))
    .filter((labId): labId is string => Boolean(labId)),
);

export function isPremiumLabScenario(scenarioId: string): boolean {
  return PREMIUM_LAB_SCENARIOS.has(scenarioId);
}

export function getPremiumLabScenarioPrice(scenarioId: string): number | null {
  return PREMIUM_LAB_PRICES[scenarioId] ?? null;
}

export function getPremiumLabId(scenarioId: string): string | null {
  const match = SCENARIO_LAB_PREFIXES.find(([prefix]) => scenarioId.startsWith(prefix));
  return match?.[1] ?? null;
}

export function isPremiumLab(labId: string): boolean {
  return PREMIUM_LAB_IDS.has(labId);
}

/** Lowest scenario unlock price in a Lab, used for discovery card labels. */
export function getPremiumLabStartingPrice(labId: string): number | null {
  if (!isPremiumLab(labId)) return null;
  const prices = Object.entries(PREMIUM_LAB_PRICES)
    .filter(([scenarioId]) => getPremiumLabId(scenarioId) === labId)
    .map(([, price]) => price);
  return prices.length > 0 ? Math.min(...prices) : null;
}

export function getPremiumLabScenarioCount(labId: string): number {
  return Object.keys(PREMIUM_LAB_PRICES).filter(
    (scenarioId) => getPremiumLabId(scenarioId) === labId,
  ).length;
}
