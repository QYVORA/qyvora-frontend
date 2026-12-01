import { describe, expect, it } from 'vitest';
import { createInitialState, processInput } from '../state';

describe('terminal pipeline state', () => {
  it('feeds each pipe stage into the next command stdin', () => {
    const result = processInput('echo alpha beta | grep alpha', createInitialState());
    const output = result.lines.filter((line) => line.type === 'output').map((line) => line.text).join('\n');

    expect(output).toBe('alpha beta');
    expect(result.lines.some((line) => line.type === 'input')).toBe(true);
  });

  it('keeps only the final stage output for a pipeline', () => {
    const result = processInput('ls | echo final', createInitialState());
    const output = result.lines.filter((line) => line.type === 'output').map((line) => line.text).join('\n');

    expect(output).toBe('final');
  });
});
