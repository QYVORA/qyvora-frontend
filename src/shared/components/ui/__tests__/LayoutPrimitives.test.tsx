import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge from '../Badge';
import BatchPagination from '../BatchPagination';
import { CardFooter, CardHeader, CardMeta } from '../Card';
import { Dialog, DialogContent } from '../Dialog';
import FilterTabs from '../FilterTabs';
import Input from '../Input';
import SegmentedTabs from '../SegmentedTabs';
import Select from '../Select';
import Textarea from '../Textarea';
import Switch from '../Switch';
import Toggle from '../Toggle';

describe('shared layout primitives', () => {
  it('gives badges a stable icon slot', () => {
    render(<Badge icon={<span data-testid="badge-icon" />}>Active</Badge>);

    const badge = screen.getByText('Active');
    expect(badge).toHaveClass('inline-flex', 'min-w-0', 'gap-1', 'whitespace-nowrap');
    expect(screen.getByTestId('badge-icon').parentElement).toHaveClass('shrink-0');
  });

  it('keeps segmented tabs on one line with a 44px target', () => {
    render(
      <SegmentedTabs
        ariaLabel="View"
        value="all"
        onChange={vi.fn()}
        tabs={[{ value: 'all', label: 'All', count: 12 }]}
      />,
    );

    expect(screen.getByRole('tab')).toHaveClass('min-h-[44px]', 'whitespace-nowrap');
  });

  it('uses the v2 control radius on form fields', () => {
    render(
      <>
        <Input aria-label="Name" />
        <Select aria-label="Role" options={[{ value: 'admin', label: 'Admin' }]} />
        <Textarea aria-label="Notes" />
      </>,
    );

    expect(screen.getByLabelText('Name')).toHaveClass('rounded-md');
    expect(screen.getByLabelText('Role')).toHaveClass('rounded-md');
    expect(screen.getByLabelText('Notes')).toHaveClass('rounded-md');
  });

  it('keeps filter tab content aligned', () => {
    render(
      <FilterTabs
        ariaLabel="Filter"
        activeKey="all"
        onChange={vi.fn()}
        tabs={[{ key: 'all', label: 'All', count: 4 }]}
      />,
    );

    expect(screen.getByText('4')).toHaveClass('shrink-0');
  });

  it('uses shared buttons and 44px pagination controls', () => {
    render(<BatchPagination page={1} totalPages={3} onPageChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Previous batch' })).toHaveClass('min-h-[44px]');
    expect(screen.getByRole('button', { name: 'Next batch' })).toHaveClass('min-h-[44px]');
    expect(screen.getByRole('button', { name: 'Go to batch 1' })).toHaveClass('min-h-[44px]', 'min-w-[44px]');
  });

  it('truncates dialog titles and honors custom body padding', () => {
    render(
      <Dialog open onOpenChange={vi.fn()}>
        <DialogContent title="A long dialog title" contentPadding={false} bodyClassName="custom-body">
          Dialog body
        </DialogContent>
      </Dialog>,
    );

    expect(screen.getByRole('heading', { name: 'A long dialog title' })).toHaveClass('min-w-0', 'flex-1', 'break-words');
    expect(screen.getByText('Dialog body')).toHaveClass('custom-body');
    expect(screen.getByText('Dialog body')).not.toHaveClass('p-5');
  });

  it('uses a shared modal footer contract', async () => {
    const { ModalFooter } = await import('../Dialog');
    render(
      <ModalFooter>
        <button type="button">Cancel</button>
        <button type="button">Save</button>
      </ModalFooter>,
    );

    expect(screen.getByRole('button', { name: 'Save' }).parentElement).toHaveClass(
      'flex',
      'flex-col-reverse',
      'sm:flex-row',
    );
  });

  it('provides shared card slot primitives', () => {
    render(
      <>
        <CardHeader data-testid="header">Header</CardHeader>
        <CardMeta icon={<span data-testid="meta-icon" />}>Meta</CardMeta>
        <CardFooter data-testid="footer">Footer</CardFooter>
      </>,
    );

    expect(screen.getByText('Header')).toHaveClass('flex', 'min-w-0', 'items-center');
    expect(screen.getByText('Meta').parentElement).toHaveClass('inline-flex', 'min-w-0');
    expect(screen.getByText('Footer')).toHaveClass('mt-auto', 'flex-wrap', 'gap-2');
  });

  it('gives switches a 44px hit area', () => {
    render(<Switch checked={false} onCheckedChange={vi.fn()} label="Notifications" />);

    expect(screen.getByRole('switch')).toHaveClass('min-h-[44px]', 'min-w-[44px]');
  });

  it('composes Toggle from the shared Switch primitive', () => {
    render(<Toggle checked onCheckedChange={vi.fn()} label="Email alerts" />);

    expect(screen.getByRole('switch')).toHaveClass('min-h-[44px]', 'min-w-[44px]');
  });
});
