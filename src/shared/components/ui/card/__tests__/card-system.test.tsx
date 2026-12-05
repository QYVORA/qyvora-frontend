import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  CardMedia,
  ContentCard,
  MediaCard,
  PlanCard,
  ProfileCard,
  ResourceCard,
} from '../index';

describe('shared card system', () => {
  it('renders media cards as links with a stable 16:9 media region', () => {
    const { container } = render(
      <MemoryRouter>
        <MediaCard
          to="/learn/network"
          image="/cover.webp"
          imageAlt="Network lab cover"
          title="Network lab"
          description="Map a live network."
        />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: /Network lab/ });
    expect(link).toHaveAttribute('href', '/learn/network');
    const media = container.querySelector('img')?.parentElement;
    expect(media).toHaveClass('aspect-[16/9]');
  });

  it('renders layered slanted artwork for logo and artwork media', () => {
    render(
      <MediaCard
        image="/logo.webp"
        imageAlt="QYVORA logo"
        mediaKind="logo"
        title="Product"
        mediaContent={<img src="/mark.webp" alt="Product mark" />}
      />,
    );

    expect(screen.getAllByRole('img', { name: /QYVORA logo/ })).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'Product mark' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /QYVORA logo/ })).toHaveClass('-rotate-12');
  });

  it('keeps content, resource, profile and plan cards on the shared surface', () => {
    const { container } = render(
      <>
        <ContentCard title="Content" description="Body" />
        <ResourceCard title="Resource" description="Sheet" />
        <ProfileCard name="Operator" role="Engineer" />
        <PlanCard eyebrow="Plan" price="GHS 100" features={[{ label: 'Now', value: 'GHS 50' }]} />
      </>,
    );

    for (const card of Array.from(container.querySelectorAll('.rounded-2xl'))) {
      expect(card.className).toContain('border-border-subtle');
      expect(card.className).toContain('bg-surface');
    }
  });

  it('uses the shared media slot with the 16:9 contract', () => {
    const { container } = render(<CardMedia image="/photo.webp" alt="Photo" />);
    const media = container.firstElementChild;

    expect(media).toHaveClass('aspect-[16/9]');
    expect(media?.className).not.toContain('aspect-square');
  });
});
