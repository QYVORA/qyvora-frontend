export const MOTION_EASE = {
  smooth: [0.22, 1, 0.36, 1] as const,
  expo: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOTION_DURATION = {
  instant: 0.12,
  fast: 0.16,
  base: 0.26,
  slow: 0.42,
} as const;
