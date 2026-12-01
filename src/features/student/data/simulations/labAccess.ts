import {
  PREMIUM_LAB_PRICES,
  getPremiumLabScenarioPrice,
  isPremiumLabScenario,
} from '@/core/services/labPricing';

/** @deprecated Use `PREMIUM_LAB_PRICES` from `@/core/services/labPricing`. */
export const ADVANCED_LAB_COSTS: Record<string, number> = PREMIUM_LAB_PRICES;

export const getLabCpCost = (scenarioId: string): number | null =>
  getPremiumLabScenarioPrice(scenarioId);

export const isAdvancedLab = (scenarioId: string): boolean =>
  isPremiumLabScenario(scenarioId);
