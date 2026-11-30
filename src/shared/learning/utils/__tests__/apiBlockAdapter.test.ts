import { describe, expect, it } from 'vitest';
import { adaptApiBlock, adaptApiBlocks, type ApiLearningBlock } from '../apiBlockAdapter';

describe('adaptApiBlock', () => {
  it('maps heading, paragraph, list, code and terminal blocks to learning blocks', () => {
    const blocks: ApiLearningBlock[] = [
      { id: 'heading', type: 'heading', text: 'Setup' },
      { id: 'paragraph', type: 'paragraph', text: 'Read carefully.' },
      { id: 'list', type: 'list', style: 'ordered', items: ['One', 'Two'] },
      { id: 'code', type: 'code', language: 'python', code: 'print("hello")' },
      { id: 'terminal', type: 'terminal', environment: 'windows-cmd', command: 'dir' },
    ];

    const adapted = adaptApiBlocks(blocks);

    expect(adapted.map((block) => block.type)).toEqual(['text', 'text', 'recall', 'code', 'command']);
    expect(adapted[0]).toMatchObject({ id: 'heading', title: 'Setup' });
    expect(adapted[2]).toMatchObject({ points: ['One', 'Two'], ordered: true });
    expect(adapted[3]).toMatchObject({ language: 'python', code: 'print("hello")' });
    expect(adapted[4]).toMatchObject({ command: 'dir', shell: 'cmd' });
  });

  it('maps API quiz choices and correctChoiceId to frontend quiz questions', () => {
    const adapted = adaptApiBlock({
      id: 'quiz',
      type: 'quiz',
      questions: [{
        id: 'q1',
        prompt: 'Which port is used by HTTPS?',
        choices: [{ id: 'choice-1', text: '80' }, { id: 'choice-2', text: '443' }],
        correctChoiceId: 'choice-2',
        explanation: 'HTTPS uses port 443.',
      }],
    });

    expect(adapted).toMatchObject({
      type: 'checkpoint',
      checkpointType: 'quiz',
      quiz: {
        questions: [{
          id: 'q1',
          question: 'Which port is used by HTTPS?',
          options: ['80', '443'],
          correctIndex: 1,
          explanation: 'HTTPS uses port 443.',
        }],
      },
    });
  });

  it('maps a public CP-bearing lab task without carrying validators', () => {
    const adapted = adaptApiBlock({
      id: 'task-block',
      type: 'lab_task',
      labTask: {
        schemaVersion: 1,
        id: 'task-1',
        labId: 'lab-1',
        stepId: 'step-1',
        type: 'flag',
        difficulty: 'beginner',
        prompt: 'Find the flag.',
        payload: { format: 'QYVORA{...}' },
        rewardPreview: { base: 5, multiplier: 3, hintPenaltyRate: 0.25 },
        hints: [2, 3],
        maxFreeAttempts: 3,
        retrySkus: ['retry:lab'],
      },
    });

    expect(adapted).toMatchObject({
      type: 'lab-task',
      id: 'task-block',
      task: { id: 'task-1', type: 'flag', prompt: 'Find the flag.' },
    });
    expect(JSON.stringify(adapted)).not.toContain('correct');
    expect(JSON.stringify(adapted)).not.toContain('solution');
  });

  it('falls back safely when a lab task payload contains a validator field', () => {
    const adapted = adaptApiBlock({
      id: 'task-block',
      type: 'lab_task',
      labTask: {
        schemaVersion: 1,
        id: 'task-1',
        labId: 'lab-1',
        stepId: 'step-1',
        type: 'flag',
        difficulty: 'beginner',
        prompt: 'Find the flag.',
        payload: { format: 'QYVORA{...}', solution: 'secret' },
        rewardPreview: { base: 5, multiplier: 3, hintPenaltyRate: 0.25 },
        hints: [2, 3],
        maxFreeAttempts: 3,
        retrySkus: ['retry:lab'],
      },
    });

    expect(adapted).toMatchObject({
      type: 'text',
      title: 'Task unavailable',
    });
    expect(JSON.stringify(adapted)).not.toContain('secret');
  });

  it('skips unsupported blocks and flattens step children', () => {
    const adapted = adaptApiBlocks([
      { id: 'unknown', type: 'future-block' },
      {
        id: 'step',
        type: 'step',
        title: 'Step title',
        blocks: [{ id: 'nested', type: 'paragraph', text: 'Nested text.' }],
      },
    ]);

    expect(adapted).toEqual([{ id: 'nested', type: 'text', content: 'Nested text.' }]);
  });
});
