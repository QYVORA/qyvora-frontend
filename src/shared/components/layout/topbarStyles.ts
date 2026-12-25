const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const activeUnderline =
  'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent';

export const topbarTileClass = [
  'flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-md',
  'text-text-secondary transition-colors hover:text-text-primary',
  focusRing,
].join(' ');

export const topbarNavItemClass = (active: boolean) =>
  [
    'group relative flex h-full min-w-0 items-center gap-2 rounded-md px-3',
    'text-sm font-medium transition-colors',
    focusRing,
    active
      ? `text-text-primary ${activeUnderline}`
      : 'text-text-secondary hover:text-text-primary',
  ].join(' ');

export const topbarNavIconClass = (active: boolean) =>
  [
    'h-5 w-5 shrink-0 transition-colors',
    active ? 'text-accent' : 'text-text-muted group-hover:text-text-secondary',
  ].join(' ');

export const topbarSplitWrapClass = (active: boolean) =>
  [
    'relative flex h-full items-stretch rounded-md',
    active
      ? 'after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent'
      : '',
  ].join(' ');

export const topbarSplitLinkClass = (active: boolean) =>
  [
    'group flex h-full min-w-0 items-center gap-2 rounded-l-md pl-3 pr-1',
    'text-sm font-medium transition-colors',
    focusRing,
    active ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary',
  ].join(' ');

export const topbarSplitTriggerClass = (active: boolean, open: boolean) =>
  [
    'flex h-full w-7 shrink-0 items-center justify-center rounded-r-md',
    'text-text-muted transition-colors hover:text-text-primary',
    focusRing,
    open ? 'text-text-primary' : active ? 'text-text-primary' : '',
  ].join(' ');
