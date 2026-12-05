import { describe, expect, it } from 'vitest';
import * as ui from '..';

describe('ui shared primitive exports', () => {
  it('exports the implemented hero and card primitives', () => {
    expect(ui.PageHero).toBeDefined();
    expect(ui.PageHeader).toBeDefined();
    expect(ui.Card).toBeDefined();
    expect(ui.CardMedia).toBeDefined();
    expect(ui.DropdownChevron).toBeDefined();
  });

  it('exports the message primitives', () => {
    expect(ui.Notice).toBeDefined();
    expect(ui.InlineCard).toBeDefined();
  });
});
