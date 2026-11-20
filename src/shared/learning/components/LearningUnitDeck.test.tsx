import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LearningUnitDeck } from './LearningUnitDeck';
import type { LearningUnit } from '../types/content';
import type { ProgressionStats } from '@/shared/types/profile';

vi.mock('@/shared/components/courses/CodeBlockRenderer', () => ({
  EducationalMarkdownRenderer: ({ text }: { text: string }) => <div>{text}</div>,
}));

const unit: LearningUnit = {
  id: 'lesson-1',
  number: 1,
  title: 'Lesson one',
  blocks: [{ type: 'text', id: 'block-1', content: 'Deck content.' }],
};

const progression: ProgressionStats = {
  points: 120,
  tierId: 'seeker',
  rank: 'Seeker',
  next: { id: 'operator', name: 'Operator', points: 250 },
  prev: null,
  pointsToNext: 130,
  progress: 48,
  capped: false,
};

describe('LearningUnitDeck', () => {
  it('renders one learning unit through the shared deck surface', () => {
    render(
      <LearningUnitDeck
        unit={unit}
        context={{ surface: 'course', sequenceId: 'course-1', unitId: unit.id }}
        progression={progression}
      />,
    );

    expect(screen.getByText('Deck content.')).toBeInTheDocument();
    expect(screen.getByText('Seeker')).toBeInTheDocument();
  });

  it('renders nothing when the unit has no blocks', () => {
    const { container } = render(
      <LearningUnitDeck
        unit={{ ...unit, blocks: [] }}
        context={{ surface: 'course', sequenceId: 'course-1', unitId: unit.id }}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
