import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StepCard from '../StepCard';
import type { BootcampStep } from '@/features/student/constants/bootcampStructure';

vi.mock('@/shared/components/courses/CodeBlockRenderer', () => ({
  EducationalMarkdownRenderer: ({ text }: { text: string }) => <div>{text}</div>,
  default: ({ text }: { text: string }) => <div>{text}</div>,
  isSafeUrl: () => true,
}));

const step: BootcampStep = {
  title: 'Introduction',
  image: null,
  instruction: [
    '# Reading section',
    'First paragraph of the lesson.',
    'Second paragraph with more detail.',
    '```bash',
    'echo hello',
    '```',
    'Third paragraph after the command.',
  ].join('\n\n'),
};

describe('StepCard reading experience', () => {
  it('renders all step content at once without card navigation', () => {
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

    expect(screen.getByRole('heading', { name: 'Reading section' })).toBeInTheDocument();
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
