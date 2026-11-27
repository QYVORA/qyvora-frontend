import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Notice, type NoticeType } from '..';

const NOTICE_TYPES: NoticeType[] = [
  'info',
  'success',
  'warning',
  'error',
  'beta',
  'coming-soon',
];

describe('Notice', () => {
  it.each(NOTICE_TYPES)('renders %s with the policy role and fixed type set', (type) => {
    render(
      <Notice type={type} title={`${type} title`}>
        {`${type} body`}
      </Notice>,
    );

    const expectedRole = type === 'error' ? 'alert' : 'status';
    const notice = screen.getByRole(expectedRole);

    expect(notice).toHaveAttribute('data-message-type', type);
    expect(notice).toHaveClass('rounded-2xl');
    expect(screen.getByText(`${type} title`)).toBeInTheDocument();
    expect(screen.getByText(`${type} body`)).toBeInTheDocument();
    expect(notice.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
  });

  it('uses tokens instead of raw colors', () => {
    const { container } = render(<Notice type="warning">Warning body</Notice>);
    const notice = container.firstElementChild as HTMLElement;

    expect(notice.className).not.toMatch(/\[#|#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
    expect(notice.querySelector('svg')?.parentElement?.className).toContain('text-warning');
  });
});
