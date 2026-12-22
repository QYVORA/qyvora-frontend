import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AuthFormLayout from '../AuthFormLayout';

const renderLayout = (child: React.ReactNode) =>
  render(
    <MemoryRouter>
      <AuthFormLayout>{child}</AuthFormLayout>
    </MemoryRouter>,
  );

const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING;

describe('AuthFormLayout', () => {
  it('renders the QYVORA logo above the form content', () => {
    renderLayout(<div data-testid="form-content">form</div>);

    const logo = document.querySelector('.logo-wrap');
    const form = screen.getByTestId('form-content');

    expect(logo).not.toBeNull();
    expect(logo?.querySelector('svg[aria-label="QYVORA"]')).not.toBeNull();
    expect(logo && form.compareDocumentPosition(logo) & FOLLOWS).toBeFalsy();
    expect(logo && logo.compareDocumentPosition(form) & FOLLOWS).toBeTruthy();
  });

  it('keeps the logo outside the desktop-only hero so it shows on mobile', () => {
    renderLayout(<div data-testid="form-content">form</div>);

    const logo = document.querySelector('.logo-wrap');
    expect(logo).not.toBeNull();
    if (!logo) return;

    const hiddenAncestor = Array.from(document.querySelectorAll('.hidden')).find((el) =>
      el.contains(logo),
    );
    expect(hiddenAncestor).toBeUndefined();
  });

  it('keeps the back link above the logo', () => {
    renderLayout(<div data-testid="form-content">form</div>);

    const backLinks = screen.getAllByRole('link', { name: /back to home/i });
    const logo = document.querySelector('.logo-wrap');
    expect(logo).not.toBeNull();
    if (!logo) return;

    expect(backLinks.length).toBeGreaterThan(0);
    backLinks.forEach((backLink) => {
      expect(backLink.compareDocumentPosition(logo) & FOLLOWS).toBeTruthy();
      expect(logo.compareDocumentPosition(backLink) & FOLLOWS).toBeFalsy();
    });
  });
});
