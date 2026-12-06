import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { LearningCard } from '../LearningCard';

describe('LearningCard media rules', () => {
  it('keeps badge art contained inside a stable 16:9 region', () => {
    const { container } = render(
      <LearningCard title="Privilege escalation" image="/badge.webp" imageAlt="Lab badge" />,
    );

    const image = container.querySelector('img');
    const region = Array.from(container.querySelectorAll('div')).find((element) =>
      element.className.includes('aspect-[16/9]'),
    );
    expect(region).toHaveClass('aspect-[16/9]');
    expect(image).toHaveClass('object-contain');
  });

  it('layers extra background artwork without a colour gradient stage', () => {
    const { container } = render(
      <LearningCard
        title="Labs"
        backgroundArtworks={['/one.webp', '/two.webp', '/three.webp']}
      />,
    );

    const media = container.querySelectorAll('img');
    const region = Array.from(container.querySelectorAll('div')).find((element) =>
      element.className.includes('aspect-[16/9]'),
    );

    expect(media).toHaveLength(3);
    expect(region).toHaveClass('bg-canvas');
    expect(region).not.toHaveAttribute('style');
  });

  it('repeats the bootcamp badge across its slanted artwork layers', () => {
    const { container } = render(
      <LearningCard
        type="bootcamp"
        title="Bootcamp"
        image="/bootcamp-badge.webp"
        heroArtSrc="/bootcamp-badge.webp"
        backgroundArtworks={['/bootcamp-badge.webp', '/bootcamp-badge.webp']}
      />,
    );

    const artwork = Array.from(container.querySelectorAll('img'))
      .filter((image) => image.getAttribute('src') === '/bootcamp-badge.webp');
    expect(artwork).toHaveLength(4);
  });
});
