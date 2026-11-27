import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { LearningCard } from '../LearningCard';

describe('LearningCard media rules', () => {
  it('keeps badge art contained inside a stable 16:9 region', () => {
    const { container } = render(
      <LearningCard title="Privilege escalation" image="/badge.webp" imageAlt="Lab badge" />,
    );

    const image = container.querySelector('img');
    const region = image?.parentElement;
    expect(region).toHaveClass('aspect-[16/9]');
    expect(image).toHaveClass('object-contain');
  });
});
