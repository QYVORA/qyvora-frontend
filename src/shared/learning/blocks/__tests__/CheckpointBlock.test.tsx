import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CheckpointBlockComponent from '../CheckpointBlock';
import type { CheckpointBlock } from '../../types/blocks';
import type { BlockRenderContext } from '../../utils/blockRegistry';

const block: CheckpointBlock = {
  id: 'cp-1',
  type: 'checkpoint',
  checkpointType: 'flag',
  title: 'Flag checkpoint',
  flag: { flagId: 'flag-1' },
};

const makeContext = (
  result: { correct: boolean; alreadySolved?: boolean } = { correct: false },
): BlockRenderContext => ({
  surface: 'lab',
  sequenceId: 'seq-1',
  unitId: 'unit-1',
  onCheckpointSubmit: vi.fn(async () => result),
});

describe('CheckpointBlock flag feedback', () => {
  it('shows an invalid notice when no flag is entered', async () => {
    render(<CheckpointBlockComponent block={block} context={makeContext()} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Submit flag' }));

    expect(await screen.findByText('Enter a flag before submitting.')).toBeInTheDocument();
    expect(
      screen.getByText('Enter a flag before submitting.').closest('[data-message-type="warning"]'),
    ).not.toBeNull();
  });

  it('shows a retry notice for an incorrect flag', async () => {
    render(<CheckpointBlockComponent block={block} context={makeContext({ correct: false })} />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Flag input'), 'QYVORA{wrong}');
    await user.click(screen.getByRole('button', { name: 'Submit flag' }));

    expect(await screen.findByText('Incorrect flag. Try again.')).toBeInTheDocument();
    expect(
      screen.getByText('Incorrect flag. Try again.').closest('[data-message-type="warning"]'),
    ).not.toBeNull();
  });

  it('shows a success notice for a correct flag', async () => {
    render(<CheckpointBlockComponent block={block} context={makeContext({ correct: true })} />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Flag input'), 'QYVORA{ok}');
    await user.click(screen.getByRole('button', { name: 'Submit flag' }));

    expect(await screen.findByText('Flag accepted. Well done!')).toBeInTheDocument();
    expect(
      screen.getByText('Flag accepted. Well done!').closest('[data-message-type="success"]'),
    ).not.toBeNull();
  });

  it('shows an already-solved notice for a repeated correct flag', async () => {
    render(
      <CheckpointBlockComponent
        block={block}
        context={makeContext({ correct: true, alreadySolved: true })}
      />,
    );
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Flag input'), 'QYVORA{done}');
    await user.click(screen.getByRole('button', { name: 'Submit flag' }));

    expect(await screen.findByText('This checkpoint was already completed.')).toBeInTheDocument();
    expect(
      screen.getByText('This checkpoint was already completed.').closest('[data-message-type="info"]'),
    ).not.toBeNull();
  });
});
