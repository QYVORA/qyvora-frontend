import {
  getMessagePolicy,
  isMessageSurface,
  type MessageSurface,
  type MessageType,
  type RequestedMessageSurface,
} from './messagePolicy';

export interface MessageDescriptor {
  type: MessageType;
  requestedSurface?: RequestedMessageSurface;
}

export interface MessageDecision {
  surface: MessageSurface;
  priority: number;
  reason: string;
}

export function selectMessageSurface(descriptor: MessageDescriptor): MessageDecision {
  const policy = getMessagePolicy(descriptor.type);
  const requested = descriptor.requestedSurface;

  const usePreferred = (reason: string): MessageDecision => ({
    surface: policy.preferredSurface,
    priority: policy.priority,
    reason,
  });

  if (requested === undefined) {
    return usePreferred(
      `${policy.type} scored ${policy.score}; using preferred surface ${policy.preferredSurface}`,
    );
  }

  if (!isMessageSurface(requested)) {
    return usePreferred(
      `${requested} is not a message surface; ${policy.type} stays on ${policy.preferredSurface}`,
    );
  }

  if (policy.allowedSurfaces.includes(requested)) {
    return {
      surface: requested,
      priority: policy.priority,
      reason: `${requested} is allowed for ${policy.type} (score ${policy.score})`,
    };
  }

  return usePreferred(
    `${requested} is not allowed for ${policy.type}; using ${policy.preferredSurface}`,
  );
}
