import request from './request';
import {
  economyConfigResponseSchema,
  type EconomyConfigResponse,
} from './responseSchemas';
import { asRecord } from '@/shared/utils/safeData';

export interface CpDailySoftCap {
  threshold: number;
  decay: number;
}

export interface EconomyConfig {
  version: string;
  epoch: string;
  taskBaseByDifficulty: Record<string, number>;
  taskTypeMultiplier: Record<string, number>;
  labBonusByDifficulty: Record<string, number>;
  hintPenaltyRate: number;
  hintPrices: Record<string, number>;
  retryPrices: Record<string, number>;
  privateLabPrices: Record<string, number>;
  cosmeticPrices: Record<string, number>;
  rareItemPrice: number;
  tournamentEntryFee: number;
  tournamentBonusPool: number;
  dailySoftCap: CpDailySoftCap;
  burnRateOnSpend: number;
  transferFeeRate: number;
  missions: Record<string, number>;
  streak: Record<string, number>;
  platformBudget: Record<string, number>;
  pendingRewardWindowMinutes: number;
}

export const EMPTY_ECONOMY_CONFIG: EconomyConfig = {
  version: '',
  epoch: '',
  taskBaseByDifficulty: {},
  taskTypeMultiplier: {},
  labBonusByDifficulty: {},
  hintPenaltyRate: 0,
  hintPrices: {},
  retryPrices: {},
  privateLabPrices: {},
  cosmeticPrices: {},
  rareItemPrice: 0,
  tournamentEntryFee: 0,
  tournamentBonusPool: 0,
  dailySoftCap: { threshold: 0, decay: 1 },
  burnRateOnSpend: 0,
  transferFeeRate: 0,
  missions: {},
  streak: {},
  platformBudget: {},
  pendingRewardWindowMinutes: 0,
};

const finiteNumber = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const numberRecord = (value: unknown): Record<string, number> => {
  const source = asRecord(value);
  const result: Record<string, number> = {};
  for (const [key, item] of Object.entries(source)) {
    result[key] = finiteNumber(item);
  }
  return result;
};

const firstNumber = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return 0;
};

const firstString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value;
  }
  return '';
};

const normalizeSoftCap = (value: unknown, decayFallback = 1): CpDailySoftCap => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { threshold: value, decay: decayFallback };
  }
  const source = asRecord(value);
  return {
    threshold: finiteNumber(source.threshold),
    decay: source.decay === undefined ? decayFallback : finiteNumber(source.decay, decayFallback),
  };
};

export function normalizeEconomyConfig(raw: unknown): EconomyConfig {
  const parsed = economyConfigResponseSchema.safeParse(raw);
  const response = parsed.success ? parsed.data : null;
  if (!response) return EMPTY_ECONOMY_CONFIG;

  const source = asRecord(response.config ?? response.economy ?? response.data ?? response);
  const prices = asRecord(source.prices);
  const hints = asRecord(prices.hints);
  const retries = asRecord(prices.retries);
  const privateLabs = asRecord(prices.privateLabs);
  const cosmetics = asRecord(prices.cosmetics);
  const tournament = asRecord(prices.tournament);
  const transfer = asRecord(source.transfer);
  const platformBudget = asRecord(source.platformBudget);

  return {
    version: firstString(source.version),
    epoch: firstString(source.epoch),
    taskBaseByDifficulty: numberRecord(source.taskBaseByDifficulty),
    taskTypeMultiplier: numberRecord(source.taskTypeMultiplier),
    labBonusByDifficulty: numberRecord(source.labBonusByDifficulty),
    hintPenaltyRate: firstNumber(source.hintPenaltyRate, source.hintPenaltyPercent, 0),
    hintPrices: { ...numberRecord(hints), ...numberRecord(source.hintPrices) },
    retryPrices: { ...numberRecord(retries), ...numberRecord(source.retryPrices) },
    privateLabPrices: { ...numberRecord(privateLabs), ...numberRecord(source.privateLabPrices) },
    cosmeticPrices: { ...numberRecord(cosmetics), ...numberRecord(source.cosmeticPrices) },
    rareItemPrice: firstNumber(source.rareItemPrice, prices.rareItem, 0),
    tournamentEntryFee: firstNumber(
      source.tournamentEntryFee,
      tournament.entry,
      prices.tournamentEntryFee,
      0,
    ),
    tournamentBonusPool: firstNumber(tournament.bonusPool, source.tournamentBonusPool, 0),
    dailySoftCap: normalizeSoftCap(source.dailySoftCap, firstNumber(source.overCapDecay, 1)),
    burnRateOnSpend: firstNumber(source.burnRateOnSpend, 0),
    transferFeeRate: firstNumber(source.transferFeeRate, transfer.feeRate, 0),
    missions: { ...numberRecord(source.missionRewards), ...numberRecord(source.missions) },
    streak: { ...numberRecord(source.streakBonusByDay), ...numberRecord(source.streak) },
    platformBudget: {
      daily: firstNumber(source.platformDailyBudget, platformBudget.daily, 0),
      yearly: firstNumber(source.platformYearlyBudget, platformBudget.yearly, 0),
      ...numberRecord(platformBudget),
    },
    pendingRewardWindowMinutes: firstNumber(
      source.pendingRewardWindowMinutes,
      transfer.pendingRewardWindowMinutes,
      0,
    ),
  };
}

export function isEconomyConfigAvailable(config: EconomyConfig): boolean {
  return Boolean(
    config.version ||
      config.epoch ||
      Object.keys(config.taskBaseByDifficulty).length > 0 ||
      Object.keys(config.taskTypeMultiplier).length > 0 ||
      Object.keys(config.labBonusByDifficulty).length > 0 ||
      Object.keys(config.hintPrices).length > 0 ||
      Object.keys(config.retryPrices).length > 0 ||
      Object.keys(config.privateLabPrices).length > 0 ||
      Object.keys(config.cosmeticPrices).length > 0 ||
      Object.keys(config.missions).length > 0 ||
      config.rareItemPrice > 0 ||
      config.tournamentEntryFee > 0,
  );
}

export async function fetchEconomyConfig(): Promise<EconomyConfig> {
  const response = await request.get<EconomyConfigResponse>('/public/economy-config');
  return normalizeEconomyConfig(response.data);
}

export function getHintPrice(config: EconomyConfig, level: 2 | 3): number {
  return config.hintPrices[`level${level}`] ?? 0;
}

export function getRetryPrice(config: EconomyConfig, key: string): number {
  return config.retryPrices[key] ?? 0;
}

export function getPrivateLabPrice(config: EconomyConfig, key: string): number {
  return config.privateLabPrices[key] ?? 0;
}

export function getCosmeticPrice(config: EconomyConfig, key: string): number {
  return config.cosmeticPrices[key] ?? 0;
}

export function getMissionReward(config: EconomyConfig, id: string): number {
  return config.missions[id] ?? 0;
}

export function getStreakReward(config: EconomyConfig, key: string): number {
  return config.streak[key] ?? 0;
}

export default fetchEconomyConfig;
