import { AxiosHeaders, type AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api', () => ({ default: { get: vi.fn() } }));

import api from '../api';
import learningContentService from '../learningContent';

const asResponse = (data: unknown): AxiosResponse<unknown> => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: { headers: new AxiosHeaders() },
});

const get = vi.mocked(api.get);

describe('learningContentService', () => {
  beforeEach(() => {
    get.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads lesson content through the backend proxy and adapts API blocks', async () => {
    get.mockResolvedValueOnce(asResponse({
      id: 'lt-1',
      title: 'Lesson One',
      summary: 'Intro',
      moduleId: 'hpb-m1',
      bootcampId: 'hpb',
      contentVersion: 'test',
      blocks: [
        { id: 'lt-1-heading', type: 'heading', text: 'Overview' },
        { id: 'lt-1-paragraph', type: 'paragraph', text: 'Read this.' },
        {
          id: 'lt-1-quiz',
          type: 'quiz',
          questions: [{
            id: 'q1',
            prompt: 'Which one?',
            choices: [{ id: 'choice-1', text: 'A' }, { id: 'choice-2', text: 'B' }],
            correctChoiceId: 'choice-2',
            explanation: 'Because B.',
          }],
        },
        { id: 'lt-1-unsupported', type: 'unsupported-block', text: 'Ignored' },
      ],
    }));

    const lesson = await learningContentService.getLesson('lt-1');

    expect(get).toHaveBeenCalledWith('/student/learning/lessons/lt-1');
    expect(lesson).toMatchObject({
      id: 'lt-1',
      title: 'Lesson One',
      moduleId: 'hpb-m1',
      bootcampId: 'hpb',
      contentVersion: 'test',
    });
    expect(lesson.blocks.map((block) => block.type)).toEqual(['text', 'text', 'checkpoint']);
    const checkpoint = lesson.blocks[2];
    expect(checkpoint.type === 'checkpoint' && checkpoint.quiz?.questions[0]?.correctIndex).toBe(1);
  });

  it('loads lab content through the backend proxy', async () => {
    get.mockResolvedValueOnce(asResponse({ id: 'hpb-m1-lab1', title: 'Lab', blocks: [] }));

    const lab = await learningContentService.getLab('hpb-m1-lab1');

    expect(get).toHaveBeenCalledWith('/student/learning/labs/hpb-m1-lab1');
    expect(lab.id).toBe('hpb-m1-lab1');
    expect(lab.blocks).toEqual([]);
  });

  it('delivers safe defaults when the API returns empty data', async () => {
    get.mockResolvedValueOnce(asResponse({}));
    get.mockResolvedValueOnce(asResponse({}));

    const lesson = await learningContentService.getLesson('missing');
    const list = await learningContentService.listModuleLessons('missing-module');

    expect(lesson).toMatchObject({ id: '', title: '', moduleId: '', bootcampId: '', blocks: [] });
    expect(list).toMatchObject({ moduleId: '', bootcampId: '', lessons: [] });
    expect(get).toHaveBeenNthCalledWith(2, '/student/learning/modules/missing-module/lessons');
  });
});
