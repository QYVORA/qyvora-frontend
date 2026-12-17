import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { LearningCard } from '../LearningCard';
import { MediaCard } from '@/shared/components/ui/card/cards';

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

  it('uses the six-image showcase arrangement only when requested', () => {
    const showcase = render(
      <LearningCard
        title="Simulations"
        backgroundArtworks={['/one.webp', '/two.webp', '/three.webp', '/four.webp', '/five.webp', '/six.webp']}
        artworkLayout="showcase"
      />,
    );
    const artwork = showcase.container.querySelectorAll('img');
    expect(artwork).toHaveLength(6);
    expect(artwork[0]).toHaveClass('left-[-10%]');
    expect(artwork[1]).toHaveClass('right-[-12%]');
    expect(artwork[2]).toHaveClass('left-[0%]');
    expect(artwork[3]).toHaveClass('right-[2%]');
    expect(artwork[4]).toHaveClass('left-[30%]');
    expect(artwork[5]).toHaveClass('right-[32%]');

    const lab = render(
      <LearningCard title="Lab" type="lab" backgroundArtworks={['/lab.webp']} />,
    );
    expect(lab.container.querySelector('img')).toHaveClass('right-[-8%]');
  });

  it('places both images in a showcase pair without clipping either logo', () => {
    const { container } = render(
      <LearningCard
        title="Simulations"
        backgroundArtworks={['/terminal.webp', '/network.webp']}
        artworkLayout="showcase"
      />,
    );
    const artwork = container.querySelectorAll('img');

    expect(artwork).toHaveLength(2);
    expect(artwork[0]).toHaveClass('left-[5%]');
    expect(artwork[1]).toHaveClass('right-[5%]');
  });

  it('applies the showcase arrangement to shared media cards when requested', () => {
    const { container } = render(
      <MediaCard
        title="Cyber Points"
        images={['/cp.webp', '/chain.webp']}
        mediaKind="logo"
        artworkLayout="showcase"
      />,
    );

    expect(container.querySelector('img')).toHaveClass('left-[5%]');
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
