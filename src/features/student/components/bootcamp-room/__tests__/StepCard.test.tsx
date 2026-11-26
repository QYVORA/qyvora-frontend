import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StepCard from '../StepCard';
import type { LearningStepMeta } from '@/features/student/constants/learningStructure';
import learningContentService from '@/core/services/learningContent';

vi.mock('@/shared/components/courses/markdown/CodeBlockRenderer', () => ({
  EducationalMarkdownRenderer: ({ text }: { text: string }) => <div>{text}</div>,
  default: ({ text }: { text: string }) => <div>{text}</div>,
  isSafeUrl: () => true,
}));

vi.mock('@/core/services/learningContent', () => ({
  default: {
    getLesson: vi.fn(),
  },
}));

const mockedGetLesson = vi.mocked(learningContentService.getLesson);

const step: LearningStepMeta = {
  title: 'Introduction',
  image: null,
};

beforeEach(() => {
  mockedGetLesson.mockResolvedValue({
    id: 'hpb-phase1-room1-step-1',
    title: 'Introduction',
    summary: '',
    moduleId: 'hpb-m1',
    bootcampId: 'hpb',
    contentVersion: 'test',
    blocks: [
      { id: 'heading', type: 'text', title: 'Reading section', content: '' },
      { id: 'p1', type: 'text', content: 'First paragraph of the lesson.' },
      { id: 'p2', type: 'text', content: 'Second paragraph with more detail.' },
      { id: 'code', type: 'code', language: 'bash', code: 'echo hello' },
      { id: 'p3', type: 'text', content: 'Third paragraph after the command.' },
    ],
  });
});

describe('StepCard reading experience', () => {
  it('renders all API lesson content at once without card navigation', async () => {
    render(
      <StepCard
        step={step}
        stepNum={1}
        phaseId="phase1"
        roomId="room1"
        isActive
        isViewed={false}
        hideHeader
        onDeckComplete={vi.fn()}
        continueLabel="Next step"
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Reading section' })).toBeInTheDocument();
    });
    expect(mockedGetLesson).toHaveBeenCalledWith('hpb-phase1-room1-step-1');
    expect(screen.getByText('First paragraph of the lesson.')).toBeInTheDocument();
    expect(screen.getByText('Second paragraph with more detail.')).toBeInTheDocument();
    expect(screen.getByText('echo hello')).toBeInTheDocument();
    expect(screen.getByText('Third paragraph after the command.')).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /next card|previous card|complete card and continue/i })).toBeNull();
    expect(screen.queryByText(/card complete|deck clear/i)).toBeNull();
  });

  it('keeps step navigation after the reading content', async () => {
    const onDeckComplete = vi.fn();
    const user = userEvent.setup();

    render(
      <StepCard
        step={step}
        stepNum={1}
        phaseId="phase1"
        roomId="room1"
        isActive
        isViewed={false}
        hideHeader
        onDeckComplete={onDeckComplete}
        continueLabel="Next step"
      />,
    );

    await user.click(screen.getByRole('button', { name: /Next step/i }));
    expect(onDeckComplete).toHaveBeenCalledOnce();
  });
});
