import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import DropdownChevron from '../DropdownChevron';

describe('DropdownChevron', () => {
  it('uses the shared circular accent treatment', () => {
    const { container } = render(<DropdownChevron />);
    const wrapper = container.firstElementChild as HTMLElement;

    expect(wrapper).toHaveClass(
      'flex',
      'h-5',
      'w-5',
      'items-center',
      'justify-center',
      'rounded-full',
      'bg-accent/10',
      'text-accent',
    );
    expect(wrapper).not.toHaveClass('rotate-180');
    expect(wrapper.querySelector('svg')).toHaveClass('h-3.5', 'w-3.5');
  });

  it('rotates when open and supports size variants', () => {
    const { container, rerender } = render(<DropdownChevron open size="lg" />);
    const wrapper = container.firstElementChild as HTMLElement;

    expect(wrapper).toHaveClass('h-6', 'w-6', 'rotate-180');

    rerender(<DropdownChevron size="sm" />);

    expect(container.firstElementChild).toHaveClass('h-4', 'w-4');
    expect(container.querySelector('svg')).toHaveClass('h-3', 'w-3');
  });
});
