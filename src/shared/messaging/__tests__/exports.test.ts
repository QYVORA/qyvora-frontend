import { describe, expect, it } from 'vitest';
import * as messaging from '..';

describe('messaging exports', () => {
  it('exports the policy and engine', () => {
    expect(messaging.MESSAGE_TYPES).toBeDefined();
    expect(messaging.MESSAGE_SURFACES).toBeDefined();
    expect(messaging.getMessagePolicy).toBeDefined();
    expect(messaging.selectMessageSurface).toBeDefined();
  });
});
