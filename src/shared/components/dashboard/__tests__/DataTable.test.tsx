import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable, { type Column } from '../DataTable';

interface Row {
  id: string;
  name: string;
  count: number;
}

const rows: Row[] = [
  { id: '1', name: 'Alpha', count: 2 },
  { id: '2', name: 'Beta', count: 1 },
  { id: '3', name: 'Gamma', count: 3 },
];

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', sortable: true, render: (row) => row.name },
  { key: 'count', header: 'Count', sortable: true, render: (row) => row.count },
];

describe('DataTable', () => {
  it('gives sortable headers an accessible name and live aria-sort', async () => {
    render(<DataTable data={rows} columns={columns} keyExtractor={(row) => row.id} />);

    const header = screen.getByRole('columnheader', { name: /Name/ });
    const sortButton = screen.getByRole('button', { name: 'Sort by Name' });
    expect(header).toHaveAttribute('aria-sort', 'none');

    await userEvent.click(sortButton);
    expect(header).toHaveAttribute('aria-sort', 'ascending');

    await userEvent.click(sortButton);
    expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  it('uses an Input for search and announces the filtered result count', async () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        keyExtractor={(row) => row.id}
        searchable
        searchPlaceholder="Search rows"
        searchFilter={(row, query) => row.name.toLowerCase().includes(query)}
      />,
    );

    const search = screen.getByRole('searchbox', { name: 'Search rows' });
    expect(search).toHaveClass('min-h-[48px]', 'rounded-md');

    await userEvent.type(search, 'beta');
    expect(screen.getByRole('status')).toHaveTextContent('1 results');
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
  });

  it('paginates with Button controls and reports the current page', async () => {
    const manyRows = Array.from({ length: 12 }, (_, index) => ({
      id: String(index + 1),
      name: `Row ${index + 1}`,
      count: index,
    }));

    render(
      <DataTable
        data={manyRows}
        columns={columns}
        keyExtractor={(row) => row.id}
        pageSize={10}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 2');
    const previous = screen.getByRole('button', { name: 'Previous page' });
    expect(previous).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 2');
    expect(previous).toBeEnabled();
  });

  it('renders an empty state without a loading prop', () => {
    render(
      <DataTable
        data={[]}
        columns={columns}
        keyExtractor={(row) => row.id}
        emptyTitle="Nothing here"
      />,
    );

    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
