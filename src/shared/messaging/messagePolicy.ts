export const MESSAGE_TYPES = ['info', 'success', 'warning', 'error', 'beta', 'coming-soon'] as const;

export type MessageType = (typeof MESSAGE_TYPES)[number];

export const MESSAGE_SURFACES = ['toast', 'inline', 'top-strip', 'pwa-stack'] as const;

export type MessageSurface = (typeof MESSAGE_SURFACES)[number];

export const REJECTED_MESSAGE_SURFACES = ['popup'] as const;

export type RejectedMessageSurface = (typeof REJECTED_MESSAGE_SURFACES)[number];

export type RequestedMessageSurface = MessageSurface | RejectedMessageSurface;

export type MessageScore = 0 | 1 | 2 | 3;

export interface MessageScores {
  urgency: MessageScore;
  persistence: MessageScore;
  userAction: MessageScore;
  interruption: MessageScore;
}

export interface MessagePolicy {
  type: MessageType;
  scores: MessageScores;
  score: number;
  priority: number;
  allowedSurfaces: readonly MessageSurface[];
  preferredSurface: MessageSurface;
  dismissible: boolean;
}

const SCORE_WEIGHTS = {
  urgency: 4,
  persistence: 3,
  userAction: 2,
  interruption: 1,
} as const;

export const MAX_MESSAGE_SCORE = 30;

export function scoreMessage(scores: MessageScores): number {
  return (
    scores.urgency * SCORE_WEIGHTS.urgency +
    scores.persistence * SCORE_WEIGHTS.persistence +
    scores.userAction * SCORE_WEIGHTS.userAction +
    scores.interruption * SCORE_WEIGHTS.interruption
  );
}

function definePolicy(
  policy: Omit<MessagePolicy, 'score' | 'priority'>,
): MessagePolicy {
  const score = scoreMessage(policy.scores);
  return {
    ...policy,
    score,
    priority: MAX_MESSAGE_SCORE - score + 1,
  };
}

export const MESSAGE_POLICIES: Record<MessageType, MessagePolicy> = {
  info: definePolicy({
    type: 'info',
    scores: { urgency: 0, persistence: 1, userAction: 0, interruption: 0 },
    allowedSurfaces: ['inline', 'toast'],
    preferredSurface: 'inline',
    dismissible: true,
  }),
  success: definePolicy({
    type: 'success',
    scores: { urgency: 1, persistence: 0, userAction: 0, interruption: 0 },
    allowedSurfaces: ['toast', 'inline'],
    preferredSurface: 'toast',
    dismissible: true,
  }),
  warning: definePolicy({
    type: 'warning',
    scores: { urgency: 2, persistence: 2, userAction: 1, interruption: 1 },
    allowedSurfaces: ['inline', 'pwa-stack', 'toast'],
    preferredSurface: 'inline',
    dismissible: false,
  }),
  error: definePolicy({
    type: 'error',
    scores: { urgency: 3, persistence: 3, userAction: 2, interruption: 3 },
    allowedSurfaces: ['inline', 'pwa-stack', 'toast'],
    preferredSurface: 'inline',
    dismissible: false,
  }),
  beta: definePolicy({
    type: 'beta',
    scores: { urgency: 0, persistence: 3, userAction: 1, interruption: 0 },
    allowedSurfaces: ['inline', 'top-strip'],
    preferredSurface: 'inline',
    dismissible: false,
  }),
  'coming-soon': definePolicy({
    type: 'coming-soon',
    scores: { urgency: 0, persistence: 2, userAction: 0, interruption: 0 },
    allowedSurfaces: ['top-strip', 'inline'],
    preferredSurface: 'top-strip',
    dismissible: true,
  }),
};

export function getMessagePolicy(type: MessageType): MessagePolicy {
  return MESSAGE_POLICIES[type];
}

export function isMessageSurface(
  surface: RequestedMessageSurface,
): surface is MessageSurface {
  return (MESSAGE_SURFACES as readonly string[]).includes(surface);
}

export function canDismissMessage(type: MessageType): boolean {
  return MESSAGE_POLICIES[type].dismissible;
}
